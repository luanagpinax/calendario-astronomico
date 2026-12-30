import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  carregarEscolhas,
  carregarPreferencias,
  linhaDasPreferencias,
  preferenciasDaLinha,
  salvarEscolha,
  salvarPreferencias,
} from '../preferenciasService';
import { preferenciasPadrao } from '../tipos';

// Sem .env nos testes: o Supabase fica "não configurado" e tudo vive no aparelho.
jest.mock('../../supabase/cliente', () => ({
  supabaseConfigurado: () => false,
  obterSupabase: () => {
    throw new Error('não deveria chamar o Supabase');
  },
}));

beforeEach(() => AsyncStorage.clear());

describe('linhas do banco', () => {
  it('converte nos dois sentidos sem perder nada', () => {
    const linha = linhaDasPreferencias(preferenciasPadrao);
    expect(linha).toEqual({
      antecedencia: '1_dia',
      avisar_eclipses: true,
      avisar_superluas: true,
      avisar_fases_lua: false,
      avisar_chuvas_meteoros: true,
    });
    expect(preferenciasDaLinha(linha)).toEqual(preferenciasPadrao);
  });
});

describe('sem conta disponível', () => {
  it('começa com os padrões do protótipo', async () => {
    expect(await carregarPreferencias('pessoa-1')).toEqual(preferenciasPadrao);
    expect(await carregarEscolhas('pessoa-1')).toEqual({});
  });

  it('guarda no aparelho e lê de volta', async () => {
    const novas = { ...preferenciasPadrao, antecedencia: '1_hora' as const };
    await salvarPreferencias('pessoa-1', novas);
    expect(await carregarPreferencias('pessoa-1')).toEqual(novas);

    await salvarEscolha('pessoa-1', 'lua-cheia-2027-01-22', true);
    await salvarEscolha('pessoa-1', 'eclipse-sol-2027-02-06', false);
    expect(await carregarEscolhas('pessoa-1')).toEqual({
      'lua-cheia-2027-01-22': true,
      'eclipse-sol-2027-02-06': false,
    });
  });

  it('cada conta tem as próprias escolhas', async () => {
    await salvarEscolha('pessoa-1', 'lua-cheia-2027-01-22', true);
    expect(await carregarEscolhas('pessoa-2')).toEqual({});
  });
});
