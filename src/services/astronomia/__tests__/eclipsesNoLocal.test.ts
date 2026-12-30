import { observadorDe } from '../amostragem';
import { eclipseLunarNoLocal, eclipseSolarNoLocal, eclipsesLunaresNoPeriodo, eclipsesSolaresNoPeriodo } from '../eclipses';
import { formatarHorario } from '../fuso';
import { puntaDelEste, rioDeJaneiro, saoPaulo } from './locais';

/** Referências de eventos-2027.md (seção 3): NASA e Wikipedia. */
const inicio = new Date('2027-01-01T00:00:00Z');
const fim = new Date('2028-01-01T00:00:00Z');
const solares = eclipsesSolaresNoPeriodo(inicio, fim);
const lunares = eclipsesLunaresNoPeriodo(inicio, fim);
const solarDe = (dia: string) => solares.find((e) => e.maximoUtc.toISOString().startsWith(dia))!;
const lunarDe = (dia: string) => lunares.find((e) => e.maximoUtc.toISOString().startsWith(dia))!;

describe('eclipse solar anular de 06/02/2027 visto da América do Sul', () => {
  it('é parcial no Rio de Janeiro, com cerca de 84% do Sol coberto, por volta das 13h', () => {
    const noRio = eclipseSolarNoLocal(solarDe('2027-02-06'), observadorDe(rioDeJaneiro));
    expect(noRio.visibilidade.visivel).toBe(true);
    expect(noRio.tipoNoLocal).toBe('parcial');
    expect(noRio.fracaoDoSolCoberta!).toBeGreaterThan(0.82);
    expect(noRio.fracaoDoSolCoberta!).toBeLessThan(0.86);
    expect(formatarHorario(noRio.visibilidade.melhorHorarioUtc!, rioDeJaneiro.fuso).slice(0, 2)).toMatch(/1[23]/);
  });

  it('é anular em Punta del Este, no Uruguai', () => {
    const noUruguai = eclipseSolarNoLocal(solarDe('2027-02-06'), observadorDe(puntaDelEste));
    expect(noUruguai.tipoNoLocal).toBe('anular');
    expect(noUruguai.visibilidade.qualidade).toBe('otima');
  });
});

describe('eclipses de 2027 vistos de São Paulo', () => {
  const observador = observadorDe(saoPaulo);

  it('o eclipse solar total de 02/08 não é visível', () => {
    const total = eclipseSolarNoLocal(solarDe('2027-08-02'), observador);
    expect(total.visibilidade).toMatchObject({ visivel: false, motivo: 'fora-da-faixa-do-eclipse' });
  });

  it('o lunar penumbral de 20/02 é visível à noite', () => {
    const eclipse = eclipseLunarNoLocal(lunarDe('2027-02-20'), observador);
    expect(eclipse.visibilidade.visivel).toBe(true);
    expect(eclipse.visibilidade.melhorHorarioUtc!.toISOString()).toBe(lunarDe('2027-02-20').maximoUtc.toISOString());
  });

  it('o lunar penumbral de 18/07 não é visível (é dia no Brasil)', () => {
    expect(eclipseLunarNoLocal(lunarDe('2027-07-18'), observador).visibilidade).toMatchObject({ visivel: false, motivo: 'abaixo-do-horizonte' });
  });

  it('o lunar penumbral de 17/08 é visível de madrugada', () => {
    const eclipse = eclipseLunarNoLocal(lunarDe('2027-08-17'), observador);
    expect(eclipse.visibilidade.visivel).toBe(true);
    // NASA: máximo às 07:14 UTC (04:14 em Brasília); a tabela arredonda para o minuto.
    expect(Math.abs(eclipse.visibilidade.melhorHorarioUtc!.getTime() - Date.parse('2027-08-17T07:14:00Z'))).toBeLessThanOrEqual(2 * 60_000);
  });

  it('o lunar de 20/02 dura de 21:12 a 01:13 UTC, como na NASA (até 2 min)', () => {
    const eclipse = lunarDe('2027-02-20');
    expect(Math.abs(eclipse.inicioUtc!.getTime() - Date.parse('2027-02-20T21:12:00Z'))).toBeLessThanOrEqual(2 * 60_000);
    expect(Math.abs(eclipse.fimUtc!.getTime() - Date.parse('2027-02-21T01:13:00Z'))).toBeLessThanOrEqual(2 * 60_000);
  });
});
