/**
 * Eclipses do Sol e da Lua no mundo todo, calculados no aparelho com o
 * Astronomy Engine. A visibilidade em cada cidade entra numa próxima etapa.
 */
import {
  EclipseKind,
  NextGlobalSolarEclipse,
  NextLunarEclipse,
  SearchGlobalSolarEclipse,
  SearchLunarEclipse,
} from 'astronomy-engine';

import { paraData, paraInstante } from './conversoes';

export type TipoDeEclipse = 'penumbral' | 'parcial' | 'anular' | 'total';

export interface Eclipse {
  astro: 'sol' | 'lua';
  tipo: TipoDeEclipse;
  /** Instante do máximo do eclipse, em UTC. */
  maximoUtc: Date;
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
    eclipses.push({ astro: 'sol', tipo: tipoPorKind[eclipse.kind], maximoUtc: paraData(eclipse.peak) });
    eclipse = NextGlobalSolarEclipse(eclipse.peak);
  }

  return eclipses;
}

export function eclipsesLunaresNoPeriodo(inicioUtc: Date, fimUtc: Date): Eclipse[] {
  const eclipses: Eclipse[] = [];
  let eclipse = SearchLunarEclipse(paraInstante(inicioUtc));

  while (eclipse.peak.date < fimUtc) {
    eclipses.push({ astro: 'lua', tipo: tipoPorKind[eclipse.kind], maximoUtc: paraData(eclipse.peak) });
    eclipse = NextLunarEclipse(eclipse.peak);
  }

  return eclipses;
}
