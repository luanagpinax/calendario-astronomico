/**
 * Fases principais da Lua (nova, quartos e cheia), calculadas no aparelho
 * com o Astronomy Engine. Os horários saem em UTC; a tela converte para o
 * fuso do local escolhido.
 */
import { NextMoonQuarter, SearchMoonQuarter } from 'astronomy-engine';

import { paraData, paraInstante } from './conversoes';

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
