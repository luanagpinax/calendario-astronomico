import { ajustarInstante } from './useDetalheEvento';

describe('relógio do céu', () => {
  const inicio = new Date('2027-02-06T14:00:00Z');
  const fim = new Date('2027-02-06T18:00:00Z');

  test('prende na janela e anda de 5 em 5 minutos', () => {
    expect(ajustarInstante(inicio.getTime() - 3_600_000, inicio, fim)).toEqual(inicio);
    expect(ajustarInstante(fim.getTime() + 3_600_000, inicio, fim)).toEqual(fim);
    expect(ajustarInstante(new Date('2027-02-06T15:02:00Z').getTime(), inicio, fim)).toEqual(new Date('2027-02-06T15:00:00Z'));
    expect(ajustarInstante(new Date('2027-02-06T15:03:00Z').getTime(), inicio, fim)).toEqual(new Date('2027-02-06T15:05:00Z'));
  });
});
