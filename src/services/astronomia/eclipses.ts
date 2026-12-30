/**
 * Eclipses do Sol e da Lua, calculados no aparelho com o Astronomy Engine:
 * primeiro no mundo todo, depois como cada um aparece no local escolhido.
 */
import {
  Body,
  EclipseKind,
  NextGlobalSolarEclipse,
  NextLunarEclipse,
  SearchGlobalSolarEclipse,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
  type Observer,
} from 'astronomy-engine';

import { altitudeDoAstro, DIA, instantesEntre, MINUTO } from './amostragem';
import { paraData, paraInstante } from './conversoes';
import type { Visibilidade } from './tipos';

export type TipoDeEclipse = 'penumbral' | 'parcial' | 'anular' | 'total';

export interface Eclipse {
  astro: 'sol' | 'lua';
  tipo: TipoDeEclipse;
  /** Instante do máximo do eclipse, em UTC. */
  maximoUtc: Date;
  /**
   * Começo e fim, em UTC. Nos eclipses da Lua são os contatos com a
   * penumbra (valem para o mundo todo). Nos do Sol dependem do local e
   * ficam em EclipseNoLocal.
   */
  inicioUtc: Date | null;
  fimUtc: Date | null;
}

const tipoPorKind: Record<EclipseKind, TipoDeEclipse> = {
  [EclipseKind.Penumbral]: 'penumbral',
  [EclipseKind.Partial]: 'parcial',
  [EclipseKind.Annular]: 'anular',
  [EclipseKind.Total]: 'total',
};

export function eclipsesSolaresNoPeriodo(inicioUtc: Date, fimUtc: Date): Eclipse[] {
  const eclipses: Eclipse[] = [];
  let eclipse = SearchGlobalSolarEclipse(paraInstante(inicioUtc));

  while (eclipse.peak.date < fimUtc) {
    eclipses.push({ astro: 'sol', tipo: tipoPorKind[eclipse.kind], maximoUtc: paraData(eclipse.peak), inicioUtc: null, fimUtc: null });
    eclipse = NextGlobalSolarEclipse(eclipse.peak);
  }

  return eclipses;
}

export function eclipsesLunaresNoPeriodo(inicioUtc: Date, fimUtc: Date): Eclipse[] {
  const eclipses: Eclipse[] = [];
  let eclipse = SearchLunarEclipse(paraInstante(inicioUtc));

  while (eclipse.peak.date < fimUtc) {
    const maximo = paraData(eclipse.peak);
    const meiaDuracao = eclipse.sd_penum * MINUTO;
    eclipses.push({
      astro: 'lua',
      tipo: tipoPorKind[eclipse.kind],
      maximoUtc: maximo,
      inicioUtc: new Date(maximo.getTime() - meiaDuracao),
      fimUtc: new Date(maximo.getTime() + meiaDuracao),
    });
    eclipse = NextLunarEclipse(eclipse.peak);
  }

  return eclipses;
}

/** Como um eclipse aparece no local escolhido. */
export interface EclipseNoLocal {
  visibilidade: Visibilidade;
  /** Tipo visto do local: um eclipse anular pode ser só parcial na sua cidade. Null se não é visível. */
  tipoNoLocal: TipoDeEclipse | null;
  /** Eclipse do Sol: fração do disco do Sol coberta no máximo, de 0 a 1. Null nos da Lua. */
  fracaoDoSolCoberta: number | null;
  /** Começo e fim vistos do local, em UTC (eclipse do Sol), ou os contatos com a penumbra (da Lua). */
  inicioUtc: Date | null;
  fimUtc: Date | null;
}

const naoVisivel = (motivo: Visibilidade['motivo']): Visibilidade => ({
  visivel: false,
  qualidade: 'nao-visivel',
  melhorHorarioUtc: null,
  altitudeGraus: null,
  motivo,
});

/**
 * Eclipse do Sol visto do local. O Astronomy Engine procura o próximo
 * eclipse que o local consegue ver; se ele não cai no mesmo dia do eclipse
 * mundial, este não passa pela cidade (ou acontece com o Sol abaixo do horizonte).
 */
export function eclipseSolarNoLocal(eclipse: Eclipse, observador: Observer): EclipseNoLocal {
  const local = SearchLocalSolarEclipse(paraInstante(new Date(eclipse.maximoUtc.getTime() - DIA)), observador);
  const mesmoEclipse = Math.abs(local.peak.time.date.getTime() - eclipse.maximoUtc.getTime()) < DIA;

  if (!mesmoEclipse) {
    return { visibilidade: naoVisivel('fora-da-faixa-do-eclipse'), tipoNoLocal: null, fracaoDoSolCoberta: null, inicioUtc: null, fimUtc: null };
  }

  // Melhor horário: o máximo, se o Sol estiver acima do horizonte; senão, a ponta que dá para ver.
  const momentos = [local.peak, local.partial_begin, local.partial_end].filter((m) => m.altitude > 0);
  const melhor = momentos[0] ?? local.peak;
  const tipoNoLocal = tipoPorKind[local.kind];
  const qualidade = tipoNoLocal === 'anular' || tipoNoLocal === 'total' ? 'otima' : local.obscuration >= 0.5 ? 'boa' : 'fraca';

  return {
    visibilidade: {
      visivel: true,
      qualidade,
      melhorHorarioUtc: paraData(melhor.time),
      altitudeGraus: melhor.altitude,
      motivo: null,
    },
    tipoNoLocal,
    fracaoDoSolCoberta: local.obscuration,
    inicioUtc: paraData(local.partial_begin.time),
    fimUtc: paraData(local.partial_end.time),
  };
}

/**
 * Eclipse da Lua visto do local: é visível se a Lua estiver acima do
 * horizonte em algum momento entre o começo e o fim. O melhor horário é o
 * máximo, ou o momento mais alto da Lua dentro do eclipse.
 */
export function eclipseLunarNoLocal(eclipse: Eclipse, observador: Observer): EclipseNoLocal {
  const inicio = eclipse.inicioUtc ?? eclipse.maximoUtc;
  const fim = eclipse.fimUtc ?? eclipse.maximoUtc;
  const altitudeNoMaximo = altitudeDoAstro(Body.Moon, eclipse.maximoUtc, observador);
  let melhor = { instante: eclipse.maximoUtc, altitude: altitudeNoMaximo };

  if (altitudeNoMaximo <= 0) {
    for (const instante of instantesEntre(inicio, fim, 5 * MINUTO)) {
      const altitude = altitudeDoAstro(Body.Moon, instante, observador);
      if (altitude > melhor.altitude) melhor = { instante, altitude };
    }
  }

  const base = { tipoNoLocal: null, fracaoDoSolCoberta: null, inicioUtc: eclipse.inicioUtc, fimUtc: eclipse.fimUtc };
  if (melhor.altitude <= 0) return { ...base, visibilidade: naoVisivel('abaixo-do-horizonte') };

  // O penumbral é só um escurecimento sutil; total e parcial dão para ver bem.
  const qualidade = eclipse.tipo === 'penumbral' ? 'fraca' : melhor.altitude >= 15 ? 'otima' : 'boa';
  return {
    ...base,
    tipoNoLocal: eclipse.tipo,
    visibilidade: { visivel: true, qualidade, melhorHorarioUtc: melhor.instante, altitudeGraus: melhor.altitude, motivo: null },
  };
}
