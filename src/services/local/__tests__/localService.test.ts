import AsyncStorage from '@react-native-async-storage/async-storage';

import { carregarLocal, esquecerLocalNoAparelho, localValido, salvarLocal } from '../localService';

// Sem .env nos testes: o Supabase não está configurado, então vale só o aparelho.
const recife = { nome: 'Recife, PE', latitude: -8.0467, longitude: -34.8771, fuso: 'America/Sao_Paulo' };

beforeEach(() => AsyncStorage.clear());

describe('localService (sem Supabase)', () => {
  it('guarda no aparelho e lê de volta para a mesma conta', async () => {
    await salvarLocal('conta-1', recife);
    expect(await carregarLocal('conta-1')).toEqual(recife);
  });

  it('não mistura locais de contas diferentes', async () => {
    await salvarLocal('conta-1', recife);
    expect(await carregarLocal('conta-2')).toBeNull();
  });

  it('esquece o local guardado no aparelho', async () => {
    await salvarLocal('conta-1', recife);
    await esquecerLocalNoAparelho('conta-1');
    expect(await carregarLocal('conta-1')).toBeNull();
  });

  it('ignora um local estragado no aparelho', async () => {
    await AsyncStorage.setItem('estrelario:local:conta-1', '{"local":{"nome":"X"}}');
    expect(await carregarLocal('conta-1')).toBeNull();
  });
});

describe('localValido', () => {
  it('aceita um local completo', () => {
    expect(localValido(recife)).toBe(true);
  });

  it('recusa coordenadas impossíveis e fusos inventados', () => {
    expect(localValido({ ...recife, latitude: 120 })).toBe(false);
    expect(localValido({ ...recife, fuso: 'Brasil/Recife' })).toBe(false);
  });
});
