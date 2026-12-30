/**
 * Visibilidade de uma chuva de meteoros num local: na noite do pico, o
 * momento em que o radiante está mais alto com o céu escuro.
 */
import { Body, Illumination, type Observer } from 'astronomy-engine';

import { altitudeDoAstro, altitudeDoPonto, HORA, maisAltoNosTrechos, SOL_CEU_ESCURO, trechosComSolAbaixo } from '../amostragem';
import type { Visibilidade } from '../tipos';
import { chuvasDeMeteoros2027, type ChuvaDeMeteoros } from './tabela2027';

/** Radiante abaixo disso: quase nenhum meteoro aparece. */
export const RADIANTE_MINIMO = 10;
/** Radiante acima disso: a chuva rende bem. */
export const RADIANTE_BOM = 30;
/** Menos meteoros por hora que isso no melhor horário: a pessoa pode ficar meia hora sem ver nenhum. */
export const TAXA_BOA = 10;
/** Lua acima do horizonte e mais iluminada que isso apaga os meteoros fracos. */
export const LUA_QUE_ATRAPALHA = 0.5;

export interface VisibilidadeDaChuva extends Visibilidade {
  /** Meteoros por hora esperados no melhor horário, sem contar a Lua nem a poluição luminosa. */
  taxaPorHoraEstimada: number | null;
  luaAtrapalha: boolean;
  /** Fração iluminada da Lua no melhor horário. */
  luaIluminada: number | null;
}

export function chuvasNoPeriodo(inicioUtc: Date, fimUtc: Date): ChuvaDeMeteoros[] {
  return chuvasDeMeteoros2027.filter((c) => {
    const pico = new Date(c.picoUtc);
    return pico >= inicioUtc && pico < fimUtc;
  });
}

export function visibilidadeDaChuva(chuva: ChuvaDeMeteoros, observador: Observer): VisibilidadeDaChuva {
  const pico = new Date(chuva.picoUtc);
  // 12 horas para cada lado do pico: sempre cobre uma noite inteira.
  const noites = trechosComSolAbaixo(observador, new Date(pico.getTime() - 12 * HORA), new Date(pico.getTime() + 12 * HORA), SOL_CEU_ESCURO);
  const melhor = maisAltoNosTrechos(noites, (instante) =>
    altitudeDoPonto(chuva.radianteAscensaoRetaGraus, chuva.radianteDeclinacaoGraus, instante, observador),
  );

  const vazio = { taxaPorHoraEstimada: null, luaAtrapalha: false, luaIluminada: null };
  if (!melhor) {
    return { ...vazio, visivel: false, qualidade: 'nao-visivel', melhorHorarioUtc: null, altitudeGraus: null, motivo: 'sem-ceu-escuro' };
  }
  if (melhor.altitude < RADIANTE_MINIMO) {
    return { ...vazio, visivel: false, qualidade: 'nao-visivel', melhorHorarioUtc: null, altitudeGraus: melhor.altitude, motivo: 'radiante-baixo' };
  }

  const luaIluminada = Illumination(Body.Moon, melhor.instante).phase_fraction;
  const luaAtrapalha = luaIluminada >= LUA_QUE_ATRAPALHA && altitudeDoAstro(Body.Moon, melhor.instante, observador) > 0;
  const radianteAlto = melhor.altitude >= RADIANTE_BOM;
  const taxaPorHoraEstimada = chuva.zhr === null ? null : Math.round(chuva.zhr * Math.sin((melhor.altitude * Math.PI) / 180));
  // ZHR "variável" (null) costuma ser baixo; conta como poucos meteoros.
  const muitosMeteoros = taxaPorHoraEstimada !== null && taxaPorHoraEstimada >= TAXA_BOA;
  const motivo = luaAtrapalha ? 'lua-atrapalha' : !radianteAlto ? 'radiante-baixo' : !muitosMeteoros ? 'poucos-meteoros' : null;

  return {
    visivel: true,
    qualidade: motivo === null ? 'boa' : 'fraca',
    melhorHorarioUtc: melhor.instante,
    altitudeGraus: melhor.altitude,
    motivo,
    taxaPorHoraEstimada,
    luaAtrapalha,
    luaIluminada,
  };
}

export { chuvasDeMeteoros2027, ANO_DA_TABELA, type ChuvaDeMeteoros } from './tabela2027';
