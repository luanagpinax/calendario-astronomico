/**
 * O motor de eventos: junta fases da Lua, superluas, eclipses e chuvas de
 * meteoros de um período numa lista só, já com a visibilidade no local.
 * É o ponto de entrada que os ViewModels usam.
 */
import { DIA, observadorDe } from './amostragem';
import { chuvasNoPeriodo, visibilidadeDaChuva, type ChuvaDeMeteoros } from './chuvasDeMeteoros/chuvasDeMeteoros';
import {
  eclipseLunarNoLocal,
  eclipseSolarNoLocal,
  eclipsesLunaresNoPeriodo,
  eclipsesSolaresNoPeriodo,
  type TipoDeEclipse,
} from './eclipses';
import { aparenciaDaLua, fasesDaLuaNoPeriodo, type AparenciaDaLua, type FaseDaLua } from './fasesDaLua';
import { inicioDoDiaNoFuso } from './fuso';
import { apsidesNoPeriodo, classificarLuaCheia, type TamanhoDaLuaCheia } from './superluas';
import type { Categoria, LocalDeObservacao, Visibilidade } from './tipos';
import { visibilidadeDaLua } from './visibilidadeDaLua';
import { tituloDaFase, tituloDoEclipse } from './textos';

interface EventoBase {
  /** Identificador estável, usado na rota do Detalhe do evento. */
  id: string;
  categoria: Categoria;
  /** Nome curto em português, como "Lua cheia" ou "Eclipse solar anular". */
  titulo: string;
  /** Horário principal (fase exata, máximo do eclipse ou pico da chuva), em UTC. */
  instanteUtc: Date;
  visibilidade: Visibilidade;
}

export interface EventoFaseDaLua extends EventoBase {
  tipo: 'fase-da-lua';
  fase: FaseDaLua;
  /** Só nas Luas cheias; null nas outras fases. */
  tamanho: TamanhoDaLuaCheia | null;
  distanciaKm: number | null;
  aparencia: AparenciaDaLua;
  luaNasceUtc: Date | null;
  luaSePoeUtc: Date | null;
}

export interface EventoEclipse extends EventoBase {
  tipo: 'eclipse';
  astro: 'sol' | 'lua';
  /** Tipo do eclipse no mundo. */
  tipoDeEclipse: TipoDeEclipse;
  /** Tipo visto do local (null se não é visível). */
  tipoNoLocal: TipoDeEclipse | null;
  fracaoDoSolCoberta: number | null;
  inicioUtc: Date | null;
  fimUtc: Date | null;
  /** Olhar para o Sol sem filtro certificado queima a vista. */
  exigeProtecaoOcular: boolean;
}

export interface EventoChuvaDeMeteoros extends EventoBase {
  tipo: 'chuva-de-meteoros';
  chuva: ChuvaDeMeteoros;
  atividadeInicioUtc: Date;
  atividadeFimUtc: Date;
  taxaPorHoraEstimada: number | null;
  luaAtrapalha: boolean;
}

export type EventoAstronomico = EventoFaseDaLua | EventoEclipse | EventoChuvaDeMeteoros;

export const todasAsCategorias: readonly Categoria[] = ['fases-da-lua', 'superluas', 'eclipses', 'chuvas-de-meteoros'];

const diaUtc = (instante: Date) => instante.toISOString().slice(0, 10);

function fasesDaLua(local: LocalDeObservacao, inicioUtc: Date, fimUtc: Date): EventoFaseDaLua[] {
  const observador = observadorDe(local);
  const apsides = apsidesNoPeriodo(new Date(inicioUtc.getTime() - 30 * DIA), new Date(fimUtc.getTime() + 30 * DIA));

  return fasesDaLuaNoPeriodo(inicioUtc, fimUtc).map(({ fase, instanteUtc }) => {
    const cheia = fase === 'cheia' ? classificarLuaCheia(instanteUtc, apsides) : null;
    const tamanho = cheia?.tamanho ?? null;
    const visibilidade = visibilidadeDaLua(instanteUtc, fase, observador);
    const { nasceUtc, sePoeUtc, ...resto } = visibilidade;
    return {
      id: `lua-${fase}-${diaUtc(instanteUtc)}`,
      tipo: 'fase-da-lua',
      categoria: tamanho === 'superlua' ? 'superluas' : 'fases-da-lua',
      titulo: tituloDaFase(fase, tamanho),
      instanteUtc,
      visibilidade: resto,
      fase,
      tamanho,
      distanciaKm: cheia?.distanciaKm ?? null,
      aparencia: aparenciaDaLua(instanteUtc, local.latitude),
      luaNasceUtc: nasceUtc,
      luaSePoeUtc: sePoeUtc,
    };
  });
}

function eclipses(local: LocalDeObservacao, inicioUtc: Date, fimUtc: Date): EventoEclipse[] {
  const observador = observadorDe(local);
  const todos = [...eclipsesSolaresNoPeriodo(inicioUtc, fimUtc), ...eclipsesLunaresNoPeriodo(inicioUtc, fimUtc)];

  return todos.map((eclipse) => {
    const noLocal = eclipse.astro === 'sol' ? eclipseSolarNoLocal(eclipse, observador) : eclipseLunarNoLocal(eclipse, observador);
    return {
      id: `eclipse-${eclipse.astro}-${diaUtc(eclipse.maximoUtc)}`,
      tipo: 'eclipse',
      categoria: 'eclipses',
      titulo: tituloDoEclipse(eclipse.astro, eclipse.tipo),
      instanteUtc: eclipse.maximoUtc,
      visibilidade: noLocal.visibilidade,
      astro: eclipse.astro,
      tipoDeEclipse: eclipse.tipo,
      tipoNoLocal: noLocal.tipoNoLocal,
      fracaoDoSolCoberta: noLocal.fracaoDoSolCoberta,
      inicioUtc: noLocal.inicioUtc,
      fimUtc: noLocal.fimUtc,
      exigeProtecaoOcular: eclipse.astro === 'sol',
    };
  });
}

function chuvas(local: LocalDeObservacao, inicioUtc: Date, fimUtc: Date): EventoChuvaDeMeteoros[] {
  const observador = observadorDe(local);
  return chuvasNoPeriodo(inicioUtc, fimUtc).map((chuva) => {
    const { taxaPorHoraEstimada, luaAtrapalha, luaIluminada: _luaIluminada, ...visibilidade } = visibilidadeDaChuva(chuva, observador);
    return {
      id: `chuva-${chuva.id}-${chuva.picoUtc.slice(0, 4)}`,
      tipo: 'chuva-de-meteoros',
      categoria: 'chuvas-de-meteoros',
      titulo: chuva.nome,
      instanteUtc: new Date(chuva.picoUtc),
      visibilidade,
      chuva,
      atividadeInicioUtc: new Date(chuva.atividadeInicioUtc),
      atividadeFimUtc: new Date(chuva.atividadeFimUtc),
      taxaPorHoraEstimada,
      luaAtrapalha,
    };
  });
}

/**
 * Todos os eventos com horário principal entre inicioUtc (inclusive) e
 * fimUtc (exclusive), em ordem de data. Por padrão, todas as categorias.
 */
export function eventosNoPeriodo(
  local: LocalDeObservacao,
  inicioUtc: Date,
  fimUtc: Date,
  categorias: readonly Categoria[] = todasAsCategorias,
): EventoAstronomico[] {
  const querLua = categorias.includes('fases-da-lua') || categorias.includes('superluas');
  const eventos: EventoAstronomico[] = [
    ...(querLua ? fasesDaLua(local, inicioUtc, fimUtc) : []),
    ...(categorias.includes('eclipses') ? eclipses(local, inicioUtc, fimUtc) : []),
    ...(categorias.includes('chuvas-de-meteoros') ? chuvas(local, inicioUtc, fimUtc) : []),
  ];
  return eventos
    .filter((e) => categorias.includes(e.categoria))
    .sort((a, b) => a.instanteUtc.getTime() - b.instanteUtc.getTime());
}

/** Os eventos de um ano do calendário no fuso do local (de 1º de janeiro a 31 de dezembro na hora local). */
export function eventosDoAno(local: LocalDeObservacao, ano: number, categorias?: readonly Categoria[]): EventoAstronomico[] {
  return eventosNoPeriodo(local, inicioDoDiaNoFuso(ano, 1, 1, local.fuso), inicioDoDiaNoFuso(ano + 1, 1, 1, local.fuso), categorias);
}

/** Recalcula um evento a partir do id (para abrir o Detalhe do evento direto por um aviso). */
export function buscarEventoPorId(id: string, local: LocalDeObservacao): EventoAstronomico | null {
  const chuva = /^chuva-(.+)-(\d{4})$/.exec(id);
  let inicio: Date;
  let fim: Date;

  if (chuva) {
    const ano = Number(chuva[2]);
    inicio = new Date(Date.UTC(ano, 0, 1));
    fim = new Date(Date.UTC(ano + 1, 0, 1));
  } else {
    const dia = /(\d{4}-\d{2}-\d{2})$/.exec(id);
    if (!dia) return null;
    const meiaNoite = new Date(`${dia[1]}T00:00:00Z`);
    if (Number.isNaN(meiaNoite.getTime())) return null;
    inicio = meiaNoite;
    fim = new Date(meiaNoite.getTime() + DIA);
  }

  return eventosNoPeriodo(local, inicio, fim).find((e) => e.id === id) ?? null;
}
