/**
 * Regras dos avisos, sem tela e sem aparelho: fáceis de testar.
 *
 * Em linguagem simples:
 * - Um evento avisa se a pessoa ligou o aviso dele, ou se o tipo dele está
 *   ligado em "Avisar sozinho" e ela não desligou aquele evento.
 * - O aviso toca com a antecedência escolhida antes do melhor horário.
 * - Se a pessoa ligou tarde demais para essa antecedência (por exemplo, "1 dia
 *   antes" num evento de daqui a 3 horas), o aviso toca na hora do evento.
 * - Os textos saem no fuso do local escolhido, não no fuso do celular.
 */
import { formatarNoFuso } from '../local/fuso';
import type {
  Antecedencia,
  AvisoPlanejado,
  EscolhasPorEvento,
  EventoParaAviso,
  PreferenciasDeAvisos,
} from './tipos';

const minuto = 60 * 1000;
const hora = 60 * minuto;
const dia = 24 * hora;

/** Quanto tempo antes do evento cada opção avisa, em milissegundos. */
export const duracaoDaAntecedencia: Record<Antecedencia, number> = {
  na_hora: 0,
  '1_hora': hora,
  '1_dia': dia,
  '1_semana': 7 * dia,
};

/**
 * O Android guarda um número limitado de alarmes por app. Agendamos só os
 * próximos; os outros entram quando o app abrir de novo e reagendar.
 */
export const limiteDeAvisosAgendados = 50;

/** Um evento a menos de 1 minuto (ou já passado) não ganha aviso. */
const folgaMinima = minuto;

/** O aviso deste evento está ligado? */
export function avisoLigado(
  evento: Pick<EventoParaAviso, 'id' | 'categoria'>,
  preferencias: PreferenciasDeAvisos,
  escolhas: EscolhasPorEvento,
): boolean {
  const escolha = escolhas[evento.id];
  return escolha ?? preferencias.tipos[evento.categoria];
}

/**
 * Quando o aviso toca: a antecedência escolhida antes do evento, ou na hora
 * do evento se esse momento já passou. null se o evento já passou.
 */
export function momentoDoAviso(quando: Date, antecedencia: Antecedencia, agora: Date): Date | null {
  if (quando.getTime() - agora.getTime() < folgaMinima) return null;
  const comAntecedencia = new Date(quando.getTime() - duracaoDaAntecedencia[antecedencia]);
  return comAntecedencia.getTime() > agora.getTime() ? comAntecedencia : quando;
}

/** Número do dia no calendário do fuso (para saber se é hoje, amanhã...). */
function diaNoFuso(data: Date, fuso: string): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: fuso,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(data);
  const valor = (tipo: Intl.DateTimeFormatPartTypes) => Number(partes.find((p) => p.type === tipo)?.value);
  return Math.round(Date.UTC(valor('year'), valor('month') - 1, valor('day')) / dia);
}

/** "12:59" no fuso do local. */
export function horaNoFuso(data: Date, fuso: string): string {
  return formatarNoFuso(data, fuso, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}

/**
 * Quando o evento acontece, dito do ponto de vista de quem lê o aviso:
 * "Hoje às 21:40", "Amanhã às 12:59" ou "Sábado, 6 de fevereiro, às 12:59".
 */
export function quandoPorExtenso(quando: Date, lidoEm: Date, fuso: string): string {
  const diferencaEmDias = diaNoFuso(quando, fuso) - diaNoFuso(lidoEm, fuso);
  const horario = horaNoFuso(quando, fuso);
  if (diferencaEmDias === 0) return `Hoje às ${horario}`;
  if (diferencaEmDias === 1) return `Amanhã às ${horario}`;
  const data = formatarNoFuso(quando, fuso, { weekday: 'long', day: 'numeric', month: 'long' });
  return `${data.charAt(0).toUpperCase()}${data.slice(1)}, às ${horario}`;
}

/** Texto da notificação. */
export function corpoDoAviso(evento: EventoParaAviso, tocaEm: Date, fuso: string): string {
  const naHora = evento.quando.getTime() - tocaEm.getTime() < folgaMinima;
  const quando = naHora
    ? `É agora: o melhor horário é ${horaNoFuso(evento.quando, fuso)}.`
    : `${quandoPorExtenso(evento.quando, tocaEm, fuso)}.`;
  return evento.visivel ? quando : `${quando} Não dá para ver do seu local.`;
}

export interface EntradaDoPlanejamento {
  eventos: readonly EventoParaAviso[];
  preferencias: PreferenciasDeAvisos;
  escolhas: EscolhasPorEvento;
  /** Fuso IANA do local escolhido. */
  fuso: string;
  agora: Date;
  limite?: number;
}

/** Decide quais notificações agendar, em ordem, das mais próximas para as mais distantes. */
export function planejarAvisos({
  eventos,
  preferencias,
  escolhas,
  fuso,
  agora,
  limite = limiteDeAvisosAgendados,
}: EntradaDoPlanejamento): AvisoPlanejado[] {
  const vistos = new Set<string>();
  const planejados: AvisoPlanejado[] = [];

  for (const evento of eventos) {
    if (vistos.has(evento.id)) continue;
    vistos.add(evento.id);
    if (!avisoLigado(evento, preferencias, escolhas)) continue;
    const tocaEm = momentoDoAviso(evento.quando, preferencias.antecedencia, agora);
    if (!tocaEm) continue;
    planejados.push({
      eventoId: evento.id,
      tocaEm,
      titulo: evento.titulo,
      corpo: corpoDoAviso(evento, tocaEm, fuso),
    });
  }

  return planejados.sort((a, b) => a.tocaEm.getTime() - b.tocaEm.getTime()).slice(0, limite);
}

/** Eventos com aviso ligado que ainda não passaram, para a lista "Sessões marcadas". */
export function eventosComAviso(
  eventos: readonly EventoParaAviso[],
  preferencias: PreferenciasDeAvisos,
  escolhas: EscolhasPorEvento,
  agora: Date,
): EventoParaAviso[] {
  return eventos
    .filter((e) => e.quando.getTime() > agora.getTime() && avisoLigado(e, preferencias, escolhas))
    .sort((a, b) => a.quando.getTime() - b.quando.getTime());
}
