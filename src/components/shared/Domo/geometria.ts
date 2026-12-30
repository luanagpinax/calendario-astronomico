/**
 * Contas do desenho do Domo, separadas da View para poderem ser testadas.
 * Quem olha o céu está virado para o norte (o lado do céu onde o Sol e a Lua
 * passam, no Brasil): o leste fica à direita e o oeste à esquerda.
 */
import type { PosicaoNoCeu } from '@/services/ceu/posicaoNoCeu';

/** Quanto do horizonte a silhueta da cidade ocupa acima da borda do domo. */
export const ALTURA_DA_SILHUETA = 78;
/** Linha onde o céu "toca" o chão, logo acima da base da silhueta. */
export const FOLGA_DO_HORIZONTE = 8;
const MARGEM_LATERAL = 28;

export interface Ponto {
  x: number;
  y: number;
}

/**
 * Leva uma posição no céu (altura e direção) para um ponto no desenho.
 * @param topo y do ponto mais alto que um astro pode ocupar (abaixo da barra do topo)
 */
export function pontoNoDomo({ altitude, azimute }: PosicaoNoCeu, largura: number, alturaDoDomo: number, topo: number): Ponto {
  const horizonte = alturaDoDomo - FOLGA_DO_HORIZONTE;
  const rad = (azimute * Math.PI) / 180;
  const x = largura / 2 + Math.sin(rad) * (largura / 2 - MARGEM_LATERAL);
  const y = horizonte - (Math.max(-10, Math.min(90, altitude)) / 90) * (horizonte - topo);
  return { x, y };
}

/** Gerador de números pseudoaleatórios com semente: as estrelas ficam sempre no mesmo lugar. */
export function aleatorioComSemente(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Estrela {
  x: number;
  y: number;
  raio: number;
  brilho: number;
  lavanda: boolean;
}

/** Estrelas num disco de raio dado, centrado em (raio, raio): o disco gira em volta do polo sul celeste. */
export function semearEstrelas(quantidade: number, raio: number, semente = 7): Estrela[] {
  const aleatorio = aleatorioComSemente(semente);
  return Array.from({ length: quantidade }, () => {
    const r = Math.sqrt(aleatorio()) * raio;
    const a = aleatorio() * Math.PI * 2;
    const grande = aleatorio() < 0.08;
    return {
      x: raio + Math.cos(a) * r,
      y: raio + Math.sin(a) * r,
      raio: grande ? 1.6 + aleatorio() : 0.5 + aleatorio() * 0.9,
      brilho: 0.35 + aleatorio() * 0.65,
      lavanda: aleatorio() < 0.3,
    };
  });
}

/** Silhueta genérica de morros e prédios (sem retratar uma cidade real), em 400 x 120. */
export function caminhoDaSilhueta(): string {
  const w = 400;
  const h = 120;
  let d = `M0,${h} L0,70 C30,62 46,40 70,44 C92,48 96,66 118,70 `;
  let x = 118;
  const alturas = [58, 50, 64, 42, 54, 36, 60, 48, 66, 52, 40, 62, 56];
  alturas.forEach((a, i) => {
    const l = 10 + ((i * 7) % 9);
    d += `L${x},${a} L${x + l},${a} `;
    x += l;
  });
  d += `C${x + 20},58 ${x + 30},18 ${x + 48},16 C${x + 62},16 ${x + 66},40 ${x + 78},56 `;
  d += `C${x + 96},64 ${w - 40},52 ${w},60 L${w},${h} Z`;
  return d;
}
