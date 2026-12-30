import { luasCheiasNoPeriodo, superluasNoPeriodo } from '../superluas';

/**
 * Referências de eventos-2027.md (seção 5): perigeus e apogeus do
 * Almanaque Náutico da Nova Zelândia (LINZ) e da tabela Moonblink,
 * classificação da Star Walk.
 */
const inicio = new Date('2027-01-01T00:00:00Z');
const fim = new Date('2028-01-01T00:00:00Z');
const luasCheias = luasCheiasNoPeriodo(inicio, fim);
const doDia = (dia: string) => luasCheias.find((l) => l.instanteUtc.toISOString().startsWith(dia))!;

describe('superluas e microluas de 2027', () => {
  it('encontra as 2 superluas da lista: 22/01 e 20/02', () => {
    expect(superluasNoPeriodo(inicio, fim).map((l) => l.instanteUtc.toISOString().slice(0, 10))).toEqual(['2027-01-22', '2027-02-20']);
  });

  it('a de 22/01 é a mais próxima do ano, a menos de 360 mil km', () => {
    const maisProxima = luasCheias.reduce((a, b) => (a.distanciaKm < b.distanciaKm ? a : b));
    expect(maisProxima.instanteUtc.toISOString().slice(0, 10)).toBe('2027-01-22');
    expect(maisProxima.distanciaKm).toBeLessThan(360_000);
  });

  it('a de 18/07 é microlua e a mais distante do ano, acima de 405 mil km', () => {
    const maisDistante = luasCheias.reduce((a, b) => (a.distanciaKm > b.distanciaKm ? a : b));
    expect(doDia('2027-07-18').tamanho).toBe('microlua');
    expect(maisDistante.instanteUtc.toISOString().slice(0, 10)).toBe('2027-07-18');
    expect(maisDistante.distanciaKm).toBeGreaterThan(405_000);
  });

  it('as 3 microluas da lista: 19/06, 18/07 e 17/08 (UTC)', () => {
    // A Lua cheia de junho é 19/06 00:44 UTC; a Star Walk e o eventos-2027.md a listam como microlua.
    expect(luasCheias.filter((l) => l.tamanho === 'microlua').map((l) => l.instanteUtc.toISOString().slice(0, 10))).toEqual([
      '2027-06-19',
      '2027-07-18',
      '2027-08-17',
    ]);
  });
});
