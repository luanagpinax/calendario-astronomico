/**
 * A "cena" do Domo para um evento num instante: altura do Sol (cor do céu),
 * o astro na posição de verdade e o caminho dele no céu.
 * Também diz em que intervalo o relógio do céu do Detalhe pode girar.
 */
import { aparenciaDaLua, type EventoAstronomico, type LocalDeObservacao } from '@/services/astronomia';

import { alturaDoSol, posicaoNoCeu, type AlvoNoCeu, type PosicaoNoCeu } from './posicaoNoCeu';

const MINUTO = 60_000;
const HORA = 60 * MINUTO;

export type AstroDaCena =
  | { tipo: 'sol'; posicao: PosicaoNoCeu; cobertura: number }
  | { tipo: 'lua'; posicao: PosicaoNoCeu; fracaoIluminada: number; ladoIluminado: 'esquerda' | 'direita'; sombra: number }
  | { tipo: 'meteoros'; posicao: PosicaoNoCeu };

export interface CenaDoCeu {
  alturaDoSol: number;
  astro: AstroDaCena;
  trajeto: PosicaoNoCeu[];
}

export interface JanelaDoRelogio {
  inicio: Date;
  fim: Date;
}

function alvoDo(evento: EventoAstronomico): AlvoNoCeu {
  if (evento.tipo === 'chuva-de-meteoros') {
    return { tipo: 'ponto', ascensaoRetaGraus: evento.chuva.radianteAscensaoRetaGraus, declinacaoGraus: evento.chuva.radianteDeclinacaoGraus };
  }
  if (evento.tipo === 'eclipse' && evento.astro === 'sol') return { tipo: 'sol' };
  return { tipo: 'lua' };
}

/**
 * Quanto do disco está encoberto num instante do eclipse: cresce do começo
 * até o máximo e diminui até o fim. É uma SIMULAÇÃO para o desenho: o valor
 * do máximo é o calculado pelo motor; o caminho entre eles é aproximado.
 */
export function coberturaSimulada(instante: Date, maximo: Date, inicio: Date | null, fim: Date | null, pico: number): number {
  const lado = instante < maximo ? inicio : fim;
  if (!lado) return 0;
  const meiaDuracao = Math.abs(lado.getTime() - maximo.getTime());
  if (meiaDuracao === 0) return 0;
  const distancia = Math.abs(instante.getTime() - maximo.getTime()) / meiaDuracao;
  if (distancia >= 1) return 0;
  return pico * Math.pow(1 - distancia, 1.5);
}

export function cenaDoEvento(evento: EventoAstronomico, local: LocalDeObservacao, instante: Date): CenaDoCeu {
  const alvo = alvoDo(evento);
  const posicao = posicaoNoCeu(alvo, instante, local);
  const janela = janelaDoRelogio(evento) ?? { inicio: new Date(instante.getTime() - 6 * HORA), fim: new Date(instante.getTime() + 6 * HORA) };
  const trajeto = amostrar(janela.inicio, janela.fim, 20 * MINUTO).map((t) => posicaoNoCeu(alvo, t, local));
  const sol = alturaDoSol(instante, local);

  if (evento.tipo === 'eclipse' && evento.astro === 'sol') {
    const cobertura = coberturaSimulada(instante, evento.visibilidade.melhorHorarioUtc ?? evento.instanteUtc, evento.inicioUtc, evento.fimUtc, evento.fracaoDoSolCoberta ?? 0);
    return { alturaDoSol: sol, astro: { tipo: 'sol', posicao, cobertura }, trajeto };
  }
  if (evento.tipo === 'chuva-de-meteoros') {
    return { alturaDoSol: sol, astro: { tipo: 'meteoros', posicao }, trajeto: [] };
  }
  const aparencia = aparenciaDaLua(instante, local.latitude);
  const sombra = evento.tipo === 'eclipse' ? coberturaSimulada(instante, evento.instanteUtc, evento.inicioUtc, evento.fimUtc, 1) : 0;
  return {
    alturaDoSol: sol,
    astro: { tipo: 'lua', posicao, fracaoIluminada: aparencia.fracaoIluminada, ladoIluminado: aparencia.ladoIluminado, sombra },
    trajeto,
  };
}

/**
 * Intervalo do relógio do céu: enquanto o eclipse acontece, ou enquanto a Lua
 * está no céu. Null quando não faz sentido girar (Lua nova, chuva de meteoros,
 * eclipse que não passa pela cidade).
 */
export function janelaDoRelogio(evento: EventoAstronomico): JanelaDoRelogio | null {
  switch (evento.tipo) {
    case 'eclipse':
      if (!evento.visibilidade.visivel || !evento.inicioUtc || !evento.fimUtc) return null;
      return { inicio: new Date(evento.inicioUtc.getTime() - 30 * MINUTO), fim: new Date(evento.fimUtc.getTime() + 30 * MINUTO) };
    case 'fase-da-lua': {
      if (evento.fase === 'nova') return null;
      const { luaNasceUtc, luaSePoeUtc } = evento;
      if (luaNasceUtc && luaSePoeUtc && luaSePoeUtc > luaNasceUtc) return { inicio: luaNasceUtc, fim: luaSePoeUtc };
      const centro = (evento.visibilidade.melhorHorarioUtc ?? evento.instanteUtc).getTime();
      return { inicio: new Date(centro - 6 * HORA), fim: new Date(centro + 6 * HORA) };
    }
    case 'chuva-de-meteoros':
      return null;
  }
}

function amostrar(inicio: Date, fim: Date, passo: number): Date[] {
  const instantes: Date[] = [];
  for (let t = inicio.getTime(); t <= fim.getTime(); t += passo) instantes.push(new Date(t));
  return instantes;
}
