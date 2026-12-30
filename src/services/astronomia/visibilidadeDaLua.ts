/**
 * Visibilidade da Lua perto de uma mudança de fase: o melhor momento para
 * olhar é quando ela está mais alta depois do pôr do Sol, dentro de 12 horas
 * para cada lado do horário exato da fase.
 */
import { Body, SearchRiseSet, type Observer } from 'astronomy-engine';

import { altitudeDoAstro, HORA, maisAltoNosTrechos, SOL_DEPOIS_DO_POR, trechosComSolAbaixo, type PontoMaisAlto } from './amostragem';
import { paraData, paraInstante } from './conversoes';
import type { FaseDaLua } from './fasesDaLua';
import type { Visibilidade } from './tipos';

/** Lua abaixo disso fica escondida por prédios e árvores. */
export const LUA_MINIMA = 5;
/** Lua acima disso: fácil de achar. */
export const LUA_BOA = 20;

export interface VisibilidadeDaLua extends Visibilidade {
  /** Nascer e pôr da Lua dentro da janela de 24 horas em volta da fase, em UTC. */
  nasceUtc: Date | null;
  sePoeUtc: Date | null;
}

export function visibilidadeDaLua(instanteUtc: Date, fase: FaseDaLua, observador: Observer): VisibilidadeDaLua {
  const inicio = new Date(instanteUtc.getTime() - 12 * HORA);
  const fim = new Date(instanteUtc.getTime() + 12 * HORA);
  const nasce = SearchRiseSet(Body.Moon, observador, +1, paraInstante(inicio), 1);
  const sePoe = SearchRiseSet(Body.Moon, observador, -1, paraInstante(inicio), 1);
  const horarios = { nasceUtc: nasce ? paraData(nasce) : null, sePoeUtc: sePoe ? paraData(sePoe) : null };

  // Na Lua nova a parte iluminada está toda virada para longe da Terra, e ela anda junto com o Sol.
  if (fase === 'nova') {
    return { ...horarios, visivel: false, qualidade: 'nao-visivel', melhorHorarioUtc: null, altitudeGraus: null, motivo: 'lua-nova' };
  }

  const alturaDaLua = (instante: Date) => altitudeDoAstro(Body.Moon, instante, observador);
  const acima = (ponto: PontoMaisAlto | null) => (ponto && ponto.altitude >= LUA_MINIMA ? ponto : null);

  // Primeiro procura só no escuro (Sol abaixo de −6°), que é quando a pessoa vai olhar.
  const noEscuro = acima(maisAltoNosTrechos(trechosComSolAbaixo(observador, inicio, fim, SOL_DEPOIS_DO_POR), alturaDaLua));
  // Se a Lua só está acima do horizonte com o céu claro, ainda dá para vê-la de dia.
  const deDia = noEscuro ? null : acima(maisAltoNosTrechos([[inicio, fim]], alturaDaLua));

  if (noEscuro) {
    return {
      ...horarios,
      visivel: true,
      qualidade: noEscuro.altitude >= LUA_BOA ? 'boa' : 'fraca',
      melhorHorarioUtc: noEscuro.instante,
      altitudeGraus: noEscuro.altitude,
      motivo: null,
    };
  }
  if (deDia) {
    return { ...horarios, visivel: true, qualidade: 'fraca', melhorHorarioUtc: deDia.instante, altitudeGraus: deDia.altitude, motivo: 'so-de-dia' };
  }
  return { ...horarios, visivel: false, qualidade: 'nao-visivel', melhorHorarioUtc: null, altitudeGraus: null, motivo: 'abaixo-do-horizonte' };
}
