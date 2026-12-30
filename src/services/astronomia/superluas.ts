/**
 * Superluas e microluas.
 *
 * "Superlua" não tem definição oficial. O Estrelário usa a regra de Richard
 * Nolle, a mais citada: a Lua cheia é superlua quando está a até 10% da
 * distância entre o perigeu (ponto mais perto da Terra) e o apogeu (mais
 * longe) daquela volta da Lua, contando a partir do perigeu. Microlua é o
 * espelho: até 10% a partir do apogeu. Perigeu e apogeu são os mais próximos
 * da Lua cheia, calculados com o Astronomy Engine.
 */
import { ApsisKind, GeoMoon, KM_PER_AU, NextLunarApsis, SearchLunarApsis, type Apsis } from 'astronomy-engine';

import { DIA } from './amostragem';
import { paraInstante } from './conversoes';
import { fasesDaLuaNoPeriodo } from './fasesDaLua';

export type TamanhoDaLuaCheia = 'superlua' | 'microlua' | 'normal';

export interface LuaCheiaClassificada {
  instanteUtc: Date;
  tamanho: TamanhoDaLuaCheia;
  /** Distância entre os centros da Terra e da Lua no instante da Lua cheia. */
  distanciaKm: number;
}

/** Fatia da faixa perigeu–apogeu que conta como "perto" (regra de Nolle). */
export const FRACAO_DA_FAIXA = 0.1;

export function distanciaDaLuaKm(instante: Date): number {
  return GeoMoon(instante).Length() * KM_PER_AU;
}

/** Perigeus e apogeus entre inicio e fim. */
export function apsidesNoPeriodo(inicioUtc: Date, fimUtc: Date): Apsis[] {
  const apsides: Apsis[] = [];
  let apside = SearchLunarApsis(paraInstante(inicioUtc));
  while (apside.time.date < fimUtc) {
    apsides.push(apside);
    apside = NextLunarApsis(apside);
  }
  return apsides;
}

function maisProxima(apsides: Apsis[], tipo: ApsisKind, instante: Date): Apsis | undefined {
  let melhor: Apsis | undefined;
  for (const apside of apsides) {
    if (apside.kind !== tipo) continue;
    if (!melhor || Math.abs(apside.time.date.getTime() - instante.getTime()) < Math.abs(melhor.time.date.getTime() - instante.getTime())) {
      melhor = apside;
    }
  }
  return melhor;
}

/** Classifica uma Lua cheia usando a lista de perigeus e apogeus em volta dela. */
export function classificarLuaCheia(instanteUtc: Date, apsides: Apsis[]): LuaCheiaClassificada {
  const distanciaKm = distanciaDaLuaKm(instanteUtc);
  const perigeu = maisProxima(apsides, ApsisKind.Pericenter, instanteUtc);
  const apogeu = maisProxima(apsides, ApsisKind.Apocenter, instanteUtc);
  let tamanho: TamanhoDaLuaCheia = 'normal';

  if (perigeu && apogeu) {
    const faixa = apogeu.dist_km - perigeu.dist_km;
    if (distanciaKm <= perigeu.dist_km + FRACAO_DA_FAIXA * faixa) tamanho = 'superlua';
    else if (distanciaKm >= apogeu.dist_km - FRACAO_DA_FAIXA * faixa) tamanho = 'microlua';
  }

  return { instanteUtc, tamanho, distanciaKm };
}

/** Todas as Luas cheias do período, já classificadas. */
export function luasCheiasNoPeriodo(inicioUtc: Date, fimUtc: Date): LuaCheiaClassificada[] {
  // Um mês de folga dos dois lados para sempre haver perigeu e apogeu em volta.
  const apsides = apsidesNoPeriodo(new Date(inicioUtc.getTime() - 30 * DIA), new Date(fimUtc.getTime() + 30 * DIA));
  return fasesDaLuaNoPeriodo(inicioUtc, fimUtc)
    .filter((f) => f.fase === 'cheia')
    .map((f) => classificarLuaCheia(f.instanteUtc, apsides));
}

export function superluasNoPeriodo(inicioUtc: Date, fimUtc: Date): LuaCheiaClassificada[] {
  return luasCheiasNoPeriodo(inicioUtc, fimUtc).filter((l) => l.tamanho === 'superlua');
}
