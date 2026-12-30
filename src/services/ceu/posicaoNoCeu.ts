/**
 * Onde um astro está no céu do local, num instante: altura acima do horizonte
 * e direção (azimute). Serve ao Domo e ao relógio do céu no Detalhe do evento.
 *
 * Em linguagem simples: o Astronomy Engine diz a posição de verdade do Sol, da
 * Lua ou do radiante de uma chuva de meteoros para a cidade escolhida. A tela
 * só traduz isso para um ponto no desenho do céu e para uma frase curta.
 */
import { Body, Equator, Horizon, Observer, type FlexibleDateTime } from 'astronomy-engine';

import type { LocalDeObservacao } from '@/services/astronomia';

export interface PosicaoNoCeu {
  /** Graus acima do horizonte (negativo: abaixo). */
  altitude: number;
  /** Graus a partir do norte, no sentido horário: 90 é leste, 270 é oeste. */
  azimute: number;
}

export type AlvoNoCeu =
  | { tipo: 'sol' }
  | { tipo: 'lua' }
  /** Radiante de uma chuva de meteoros (coordenadas fixas no céu). */
  | { tipo: 'ponto'; ascensaoRetaGraus: number; declinacaoGraus: number };

function observadorDe(local: LocalDeObservacao): Observer {
  return new Observer(local.latitude, local.longitude, local.altitudeMetros ?? 0);
}

export function posicaoNoCeu(alvo: AlvoNoCeu, instante: FlexibleDateTime, local: LocalDeObservacao): PosicaoNoCeu {
  const observador = observadorDe(local);
  if (alvo.tipo === 'ponto') {
    const h = Horizon(instante, observador, alvo.ascensaoRetaGraus / 15, alvo.declinacaoGraus, 'normal');
    return { altitude: h.altitude, azimute: h.azimuth };
  }
  const astro = alvo.tipo === 'sol' ? Body.Sun : Body.Moon;
  const eq = Equator(astro, instante, observador, true, true);
  const h = Horizon(instante, observador, eq.ra, eq.dec, 'normal');
  return { altitude: h.altitude, azimute: h.azimuth };
}

/** Altura do Sol, que decide a cor do céu (noite, crepúsculo, dia). */
export function alturaDoSol(instante: Date, local: LocalDeObservacao): number {
  return posicaoNoCeu({ tipo: 'sol' }, instante, local).altitude;
}

/** Frase curta para o relógio do céu: "Baixo, no leste", "Alto no céu"... */
export function descreverPosicao({ altitude, azimute }: PosicaoNoCeu): string {
  if (altitude < 0) return 'Abaixo do horizonte';
  if (altitude >= 60) return 'Alto no céu';
  const lado = lado8(azimute);
  if (altitude < 20) return `Baixo, no ${lado}`;
  return `Meia altura, no ${lado}`;
}

const lados = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'] as const;

function lado8(azimute: number): (typeof lados)[number] {
  const a = ((azimute % 360) + 360) % 360;
  return lados[Math.round(a / 45) % 8];
}
