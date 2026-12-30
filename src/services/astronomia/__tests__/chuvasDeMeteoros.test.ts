import { observadorDe } from '../amostragem';
import { chuvasDeMeteoros2027, visibilidadeDaChuva } from '../chuvasDeMeteoros/chuvasDeMeteoros';
import { fortaleza, saoPaulo } from './locais';

/** Referência: coluna "Do Brasil" e "Lua no pico" de eventos-2027.md (seção 2). */
const chuva = (id: string) => chuvasDeMeteoros2027.find((c) => c.id === id)!;
const emSaoPaulo = (id: string) => visibilidadeDaChuva(chuva(id), observadorDe(saoPaulo));

describe('tabela de chuvas de meteoros de 2027', () => {
  it('tem as 10 principais e as 19 secundárias, com ids únicos', () => {
    expect(chuvasDeMeteoros2027.filter((c) => c.principal)).toHaveLength(10);
    expect(chuvasDeMeteoros2027.filter((c) => !c.principal)).toHaveLength(19);
    expect(new Set(chuvasDeMeteoros2027.map((c) => c.id)).size).toBe(chuvasDeMeteoros2027.length);
  });

  it('todo pico fica dentro do período de atividade', () => {
    for (const c of chuvasDeMeteoros2027) {
      expect(Date.parse(c.picoUtc)).toBeGreaterThanOrEqual(Date.parse(c.atividadeInicioUtc));
      expect(Date.parse(c.picoUtc)).toBeLessThanOrEqual(Date.parse(c.atividadeFimUtc));
    }
  });
});

describe('chuvas de meteoros vistas de São Paulo', () => {
  it('η-Aquáridas: boa, antes do amanhecer, sem Lua', () => {
    const v = emSaoPaulo('eta-aquaridas');
    expect(v.qualidade).toBe('boa');
    expect(v.luaAtrapalha).toBe(false);
  });

  it('δ-Aquáridas do Sul: boa', () => {
    expect(emSaoPaulo('delta-aquaridas-do-sul').qualidade).toBe('boa');
  });

  it('α-Centáuridas, chuva do sul: visível, mas fraca (poucos meteoros)', () => {
    expect(emSaoPaulo('alfa-centauridas')).toMatchObject({ visivel: true, qualidade: 'fraca', motivo: 'poucos-meteoros' });
  });

  it('Quadrântidas: no máximo fraca (radiante muito ao norte)', () => {
    expect(emSaoPaulo('quadrantidas').qualidade).not.toBe('boa');
  });

  it('Úrsidas e Perseidas: não dá para ver', () => {
    expect(emSaoPaulo('ursidas')).toMatchObject({ visivel: false, motivo: 'radiante-baixo' });
    expect(emSaoPaulo('perseidas')).toMatchObject({ visivel: false, motivo: 'radiante-baixo' });
  });

  it('Gemínidas: a Lua cheia atrapalha', () => {
    expect(emSaoPaulo('geminidas')).toMatchObject({ visivel: true, qualidade: 'fraca', luaAtrapalha: true });
  });
});

describe('chuvas de meteoros vistas de Fortaleza', () => {
  it('Perseidas aparecem no Nordeste antes do amanhecer, mesmo que fracas', () => {
    const v = visibilidadeDaChuva(chuva('perseidas'), observadorDe(fortaleza));
    expect(v.visivel).toBe(true);
    expect(v.qualidade).toBe('fraca');
  });
});
