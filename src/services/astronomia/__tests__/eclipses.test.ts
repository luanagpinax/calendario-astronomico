import { eclipsesLunaresNoPeriodo, eclipsesSolaresNoPeriodo } from '../eclipses';
import { eclipsesNasa2027 } from './referencias2027';

const inicio = new Date('2027-01-01T00:00:00Z');
const fim = new Date('2028-01-01T00:00:00Z');
const minutos = (ms: number) => Math.abs(ms) / 60_000;

describe('eclipses de 2027', () => {
  const calculados = [...eclipsesSolaresNoPeriodo(inicio, fim), ...eclipsesLunaresNoPeriodo(inicio, fim)].sort(
    (a, b) => a.maximoUtc.getTime() - b.maximoUtc.getTime(),
  );

  it('encontra os mesmos 5 eclipses da NASA, com astro e tipo certos', () => {
    expect(calculados.map(({ astro, tipo }) => ({ astro, tipo }))).toEqual(
      eclipsesNasa2027.map(({ astro, tipo }) => ({ astro, tipo })),
    );
  });

  it.each(eclipsesNasa2027)('máximo do eclipse $tipo ($astro) em $maximoUtc bate com a NASA (até 2 min)', ({ maximoUtc }) => {
    const oficial = new Date(maximoUtc).getTime();
    const maisPerto = Math.min(...calculados.map((e) => minutos(e.maximoUtc.getTime() - oficial)));
    expect(maisPerto).toBeLessThanOrEqual(2);
  });
});
