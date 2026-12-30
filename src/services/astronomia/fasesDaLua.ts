/**
 * Fases da Lua, calculadas no aparelho com o Astronomy Engine. Os horários
 * saem em UTC; a tela converte para o fuso do local escolhido.
 */
import { Body, Illumination, MoonPhase, NextMoonQuarter, SearchMoonQuarter } from 'astronomy-engine';

import { paraData, paraInstante } from './conversoes';

/** As quatro fases principais, que têm horário exato. */
export type FaseDaLua = 'nova' | 'quarto-crescente' | 'cheia' | 'quarto-minguante';

export interface MudancaDeFase {
  fase: FaseDaLua;
  instanteUtc: Date;
}

const fasePorQuarto: readonly FaseDaLua[] = ['nova', 'quarto-crescente', 'cheia', 'quarto-minguante'];

/** Todas as mudanças de fase entre inicioUtc (inclusive) e fimUtc (exclusive). */
export function fasesDaLuaNoPeriodo(inicioUtc: Date, fimUtc: Date): MudancaDeFase[] {
  const fases: MudancaDeFase[] = [];
  let quarto = SearchMoonQuarter(paraInstante(inicioUtc));

  while (quarto.time.date < fimUtc) {
    fases.push({ fase: fasePorQuarto[quarto.quarter], instanteUtc: paraData(quarto.time) });
    quarto = NextMoonQuarter(quarto);
  }

  return fases;
}

/** Os oito nomes que a pessoa vê no dia a dia (as quatro fases e os intervalos entre elas). */
export type NomeDaFase =
  | 'nova'
  | 'crescente'
  | 'quarto-crescente'
  | 'gibosa-crescente'
  | 'cheia'
  | 'gibosa-minguante'
  | 'quarto-minguante'
  | 'minguante';

const nomesPorSetor: readonly NomeDaFase[] = [
  'nova',
  'crescente',
  'quarto-crescente',
  'gibosa-crescente',
  'cheia',
  'gibosa-minguante',
  'quarto-minguante',
  'minguante',
];

export interface AparenciaDaLua {
  nome: NomeDaFase;
  /** De 0 (nova) a 1 (cheia). */
  fracaoIluminada: number;
  crescendo: boolean;
  /**
   * De que lado a parte clara aparece para quem olha do local.
   * No hemisfério sul a Lua crescente fica clara do lado esquerdo;
   * no norte, do direito.
   */
  ladoIluminado: 'esquerda' | 'direita';
  hemisferio: 'sul' | 'norte';
}

/** Como a Lua aparece no céu nesse instante, vista da latitude dada. */
export function aparenciaDaLua(instante: Date, latitude: number): AparenciaDaLua {
  // 0° = nova, 90° = quarto crescente, 180° = cheia, 270° = quarto minguante.
  const angulo = MoonPhase(instante);
  const setor = Math.floor(((angulo + 22.5) % 360) / 45);
  const crescendo = angulo < 180;
  const hemisferio = latitude < 0 ? 'sul' : 'norte';
  const ladoIluminado = crescendo === (hemisferio === 'norte') ? 'direita' : 'esquerda';

  return {
    nome: nomesPorSetor[setor],
    fracaoIluminada: Illumination(Body.Moon, instante).phase_fraction,
    crescendo,
    ladoIluminado,
    hemisferio,
  };
}
