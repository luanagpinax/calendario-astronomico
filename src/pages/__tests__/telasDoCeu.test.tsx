/**
 * Confere que Início, Calendário e Detalhe do evento abrem com o céu do Rio
 * de Janeiro e mostram o que importa (sem celular: só a árvore de componentes).
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { useSessaoStore } from '@/hooks/useSessaoStore';

const mockEmpurrar = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockEmpurrar, navigate: jest.fn(), back: jest.fn(), canGoBack: () => true, replace: jest.fn() }),
  useLocalSearchParams: () => ({ id: 'eclipse-sol-2027-02-06' }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }),
}));
jest.mock('@/hooks/usePreferenciasDeAvisos', () => ({
  usePreferenciasDeAvisos: () => ({
    preferencias: require('@/services/avisos').preferenciasPadrao,
    escolhas: {},
    definirAvisoDoEvento: jest.fn(),
  }),
}));

import CalendarioPage from '../calendario/CalendarioPage';
import DetalheEventoPage from '../detalhe-evento/DetalheEventoPage';
import InicioPage from '../inicio/InicioPage';

async function comDados(tela: ReactElement) {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return await render(<QueryClientProvider client={cliente}>{tela}</QueryClientProvider>);
}

jest.setTimeout(40_000);

beforeAll(() => {
  // Só o relógio fica parado em 30/12/2026; os temporizadores seguem de verdade.
  jest.useFakeTimers({
    now: new Date('2026-12-30T03:00:00Z'),
    doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'nextTick', 'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'hrtime', 'performance'],
  });
  useSessaoStore.setState({
    usuario: { id: 'u1', email: 'pessoa@exemplo.com', nome: 'Ana' },
    local: { nome: 'Rio de Janeiro, RJ', latitude: -22.91, longitude: -43.17, fuso: 'America/Sao_Paulo' },
    localConferido: true,
  });
});
afterAll(() => jest.useRealTimers());

test('Início: destaca a superlua de janeiro e lista as próximas sessões', async () => {
  await comDados(<InicioPage />);
  expect(await screen.findByRole('header', { name: 'Superlua' }, { timeout: 15000 })).toBeTruthy();
  expect(screen.getByText(/A próxima sessão no seu céu começa em 2\d dias\./)).toBeTruthy();
  expect(screen.getByText('Próximas sessões')).toBeTruthy();
  expect(screen.getByText(/Horários no fuso Brasília/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Ver no céu'));
  expect(mockEmpurrar).toHaveBeenCalledWith({ pathname: '/evento/[id]', params: { id: 'lua-cheia-2027-01-22' } });
});

test('Calendário: abre no mês de hoje e vai para fevereiro com o eclipse no dia 6', async () => {
  await comDados(<CalendarioPage />);
  expect(screen.getByText('Dezembro de 2026')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Próximo mês'));
  await fireEvent.press(screen.getByLabelText('Próximo mês'));
  expect(screen.getByText('Fevereiro de 2027')).toBeTruthy();
  await fireEvent.press(await screen.findByLabelText(/^6 de fevereiro, .*Eclipse solar anular/));
  expect(screen.getByText('6 de fevereiro')).toBeTruthy();
});

test('Detalhe: eclipse de 06/02 parcial no Rio, com proteção dos olhos e crédito da imagem', async () => {
  await comDados(<DetalheEventoPage />);
  expect(await screen.findByRole('header', { name: 'Eclipse solar anular' }, { timeout: 15000 })).toBeTruthy();
  expect(screen.getByText('Sábado, 6 de fevereiro de 2027')).toBeTruthy();
  expect(screen.getByText('Parcial daqui')).toBeTruthy();
  expect(screen.getByText('Proteja os olhos.')).toBeTruthy();
  expect(screen.getByText(/NASA\/Paul Morris/)).toBeTruthy();
  // Eclipses entram nos avisos sozinhos nas contas novas (preferências padrão).
  expect(screen.getByText(/^Aviso ligado · /)).toBeTruthy();
  expect(screen.getByText(/cerca de 8\d% do Sol/)).toBeTruthy();
});
