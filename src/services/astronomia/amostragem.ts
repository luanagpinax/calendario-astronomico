/**
 * Ferramentas de cálculo usadas por vários tipos de evento: altura de um
 * astro no céu de um local e varredura de um intervalo de tempo.
 */
import { Body, Equator, Horizon, Observer, SearchAltitude } from 'astronomy-engine';

import { paraInstante } from './conversoes';

import type { LocalDeObservacao } from './tipos';

export const MINUTO = 60_000;
export const HORA = 60 * MINUTO;
export const DIA = 24 * HORA;

/** Sol abaixo disso: céu escuro o bastante para meteoros (fim do crepúsculo náutico). */
export const SOL_CEU_ESCURO = -12;
/** Sol abaixo disso: já escureceu o suficiente para a Lua se destacar (fim do crepúsculo civil). */
export const SOL_DEPOIS_DO_POR = -6;

export function observadorDe(local: LocalDeObservacao): Observer {
  return new Observer(local.latitude, local.longitude, local.altitudeMetros ?? 0);
}

/** Altura do astro acima do horizonte, em graus, já com a refração da atmosfera. */
export function altitudeDoAstro(astro: Body, instante: Date, observador: Observer): number {
  const equatorial = Equator(astro, instante, observador, true, true);
  return Horizon(instante, observador, equatorial.ra, equatorial.dec, 'normal').altitude;
}

/**
 * Altura de um ponto fixo do céu (como o radiante de uma chuva de meteoros).
 * As coordenadas da tabela são J2000; a diferença para a data é menor que
 * meio grau até 2030, irrelevante para dizer se o radiante está alto.
 */
export function altitudeDoPonto(ascensaoRetaGraus: number, declinacaoGraus: number, instante: Date, observador: Observer): number {
  return Horizon(instante, observador, ascensaoRetaGraus / 15, declinacaoGraus, 'normal').altitude;
}

/** Instantes de inicio até fim (inclusive), de passo em passo. */
export function instantesEntre(inicio: Date, fim: Date, passoMs: number): Date[] {
  const instantes: Date[] = [];
  for (let t = inicio.getTime(); t <= fim.getTime(); t += passoMs) instantes.push(new Date(t));
  return instantes;
}

/**
 * Trechos entre inicio e fim em que o Sol fica abaixo da altura dada (em
 * graus). Acha os horários exatos de escurecer e clarear com o Astronomy
 * Engine, em vez de medir o Sol a cada passo: deixa o cálculo do ano umas
 * cinco vezes mais rápido no celular.
 */
export function trechosComSolAbaixo(observador: Observer, inicio: Date, fim: Date, alturaDoSol: number): [Date, Date][] {
  const trechos: [Date, Date][] = [];
  const diasAte = (de: Date) => (fim.getTime() - de.getTime()) / DIA;
  let instante = inicio;
  let escuro = altitudeDoAstro(Body.Sun, inicio, observador) <= alturaDoSol;

  while (instante < fim) {
    if (escuro) {
      // +1: o Sol subindo e passando da altura (clareou).
      const clareia = SearchAltitude(Body.Sun, observador, +1, paraInstante(instante), diasAte(instante), alturaDoSol);
      const fimDoTrecho = clareia && clareia.date < fim ? clareia.date : fim;
      trechos.push([instante, fimDoTrecho]);
      instante = fimDoTrecho;
      escuro = false;
    } else {
      // −1: o Sol descendo e passando da altura (escureceu).
      const escurece = SearchAltitude(Body.Sun, observador, -1, paraInstante(instante), diasAte(instante), alturaDoSol);
      if (!escurece || escurece.date >= fim) break;
      instante = escurece.date;
      escuro = true;
    }
  }
  return trechos;
}

/** Instantes de passo em passo dentro de cada trecho. */
export function instantesNosTrechos(trechos: [Date, Date][], passoMs: number): Date[] {
  return trechos.flatMap(([inicio, fim]) => instantesEntre(inicio, fim, passoMs));
}

export interface PontoMaisAlto {
  instante: Date;
  altitude: number;
}

/**
 * O momento de maior altura dentro dos trechos: mede a cada 30 minutos e
 * depois refina de 5 em 5 minutos em volta do melhor. A altura de um astro
 * muda devagar, então o resultado é o mesmo de medir sempre de 5 em 5,
 * com bem menos contas.
 */
export function maisAltoNosTrechos(trechos: [Date, Date][], altura: (instante: Date) => number): PontoMaisAlto | null {
  let melhor: PontoMaisAlto | null = null;
  const medir = (instante: Date) => {
    const altitude = altura(instante);
    if (!melhor || altitude > melhor.altitude) melhor = { instante, altitude };
  };

  for (const [inicio, fim] of trechos) {
    instantesEntre(inicio, fim, 30 * MINUTO).forEach(medir);
    medir(fim);
  }
  const grosso = melhor as PontoMaisAlto | null;
  if (!grosso) return null;

  for (const [inicio, fim] of trechos) {
    if (grosso.instante < inicio || grosso.instante > fim) continue;
    const de = new Date(Math.max(inicio.getTime(), grosso.instante.getTime() - 30 * MINUTO));
    const ate = new Date(Math.min(fim.getTime(), grosso.instante.getTime() + 30 * MINUTO));
    instantesEntre(de, ate, 5 * MINUTO).forEach(medir);
  }
  return melhor;
}
