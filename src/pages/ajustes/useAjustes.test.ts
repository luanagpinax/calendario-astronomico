jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('expo-notifications', () => ({ cancelAllScheduledNotificationsAsync: jest.fn() }));
jest.mock('@/services/auth/authService', () => ({ excluirConta: jest.fn(), sair: jest.fn() }));

import { ErroDeLogin } from '@/services/auth/tipos';

import { mensagemDoErroAoExcluir, textoDaExclusao, textoDaFormaDeEntrar } from './useAjustes';

describe('textoDaFormaDeEntrar', () => {
  it('mostra Google para quem entra com o Google', () => {
    expect(textoDaFormaDeEntrar(['google'])).toBe('Google');
  });

  it('mostra E-mail e senha para quem criou conta com e-mail', () => {
    expect(textoDaFormaDeEntrar(['email'])).toBe('E-mail e senha');
  });

  it('mostra as duas quando o mesmo e-mail usa as duas', () => {
    expect(textoDaFormaDeEntrar(['google', 'email'])).toBe('Google e e-mail e senha');
  });

  it('esconde a linha quando o Supabase não diz a forma', () => {
    expect(textoDaFormaDeEntrar(undefined)).toBeNull();
    expect(textoDaFormaDeEntrar([])).toBeNull();
  });
});

describe('textoDaExclusao', () => {
  it('diz que apaga tudo e não dá para desfazer', () => {
    expect(textoDaExclusao(['email'])).toBe(
      'Isso apaga sua conta, seu céu salvo e todos os seus avisos. Não dá para desfazer.',
    );
  });

  it('avisa quem entra com o Google que a conta do Google não muda', () => {
    expect(textoDaExclusao(['google'])).toMatch(/Sua conta do Google continua igual\.$/);
  });
});

describe('mensagemDoErroAoExcluir', () => {
  it('fala de conexão quando falta internet', () => {
    expect(mensagemDoErroAoExcluir(new ErroDeLogin('sem-conexao'))).toBe(
      'Sem conexão com a internet. Confira o sinal e tente de novo.',
    );
  });

  it('pede para entrar de novo quando a sessão venceu', () => {
    expect(mensagemDoErroAoExcluir(new ErroDeLogin('link-vencido'))).toMatch(/^Sua sessão venceu/);
  });

  it('diz que nada foi apagado num erro desconhecido', () => {
    expect(mensagemDoErroAoExcluir(new Error('?'))).toMatch(/Nada foi apagado/);
  });
});
