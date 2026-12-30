import { fasesDaLuaNoPeriodo } from '../fasesDaLua';
import { fasesUsno2027 } from './referencias2027';

const minutos = (ms: number) => Math.abs(ms) / 60_000;

describe('fasesDaLuaNoPeriodo', () => {
  const fases = fasesDaLuaNoPeriodo(new Date('2027-01-01T00:00:00Z'), new Date('2028-01-01T00:00:00Z'));

  it('encontra as 49 mudanças de fase de 2027, na mesma ordem do USNO', () => {
    expect(fases.map((f) => f.fase)).toEqual(fasesUsno2027.map((f) => f.fase));
  });

  it.each(fasesUsno2027)('$fase em $instanteUtc bate com o USNO (até 2 min)', ({ fase, instanteUtc }) => {
    const oficial = new Date(instanteUtc);
    const calculada = fases.find((f) => f.fase === fase && minutos(f.instanteUtc.getTime() - oficial.getTime()) < 60 * 24);
    expect(calculada).toBeDefined();
    expect(minutos(calculada!.instanteUtc.getTime() - oficial.getTime())).toBeLessThanOrEqual(2);
  });
});
