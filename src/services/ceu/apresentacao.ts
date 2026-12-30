/**
 * Como cada evento do motor (services/astronomia) aparece nas telas:
 * a etiqueta de visibilidade, o horário principal e as frases "No seu céu"
 * e "Como ver". Usado pelos ViewModels de Início, Calendário e Detalhe.
 *
 * Fica em services porque três telas mostram as mesmas frases; o motor
 * continua devolvendo só dados e códigos.
 */
import {
  formatarHorario,
  nomesDasFases,
  partesNoFuso,
  textosDoMotivo,
  type EventoAstronomico,
  type LocalDeObservacao,
} from '@/services/astronomia';

import { DIAS_CURTOS, MESES_CURTOS, dataPorExtenso, diaDaSemana } from './datas';

/** Os três estados de visibilidade do DESIGN.md (Estados). */
export type EstadoDeVisibilidade = 'visivel' | 'parcial' | 'nao-visivel';

export const textosDaEtiqueta: Record<EstadoDeVisibilidade, string> = {
  visivel: 'Visível daqui',
  parcial: 'Parcial daqui',
  'nao-visivel': 'Não dá para ver daqui',
};

export function estadoDeVisibilidade(evento: EventoAstronomico): EstadoDeVisibilidade {
  const { visivel, qualidade } = evento.visibilidade;
  if (!visivel || qualidade === 'nao-visivel') return 'nao-visivel';
  // Eclipse que é anular ou total no mundo, mas só parcial na cidade.
  if (evento.tipo === 'eclipse' && evento.tipoNoLocal === 'parcial' && evento.tipoDeEclipse !== 'parcial') return 'parcial';
  if (qualidade === 'fraca') return 'parcial';
  return 'visivel';
}

/** Fases comuns da Lua: entram no calendário, mas não disputam o destaque do Início. */
export function ehFaseComum(evento: EventoAstronomico): boolean {
  return evento.tipo === 'fase-da-lua' && evento.tamanho !== 'superlua';
}

export interface HorarioPrincipal {
  instante: Date;
  /** "melhor horário", "pico", "fase às"... */
  rotulo: string;
  /** "por volta das": horário aproximado. */
  aproximado: boolean;
}

/** O horário que a tela destaca: o melhor para olhar ou, sem ele, o do próprio evento. */
export function horarioPrincipal(evento: EventoAstronomico): HorarioPrincipal {
  const melhor = evento.visibilidade.melhorHorarioUtc;
  if (melhor) return { instante: melhor, rotulo: 'melhor horário', aproximado: evento.tipo === 'chuva-de-meteoros' };
  switch (evento.tipo) {
    case 'chuva-de-meteoros':
      return { instante: evento.instanteUtc, rotulo: 'pico', aproximado: true };
    case 'eclipse':
      return { instante: evento.instanteUtc, rotulo: 'máximo', aproximado: false };
    case 'fase-da-lua':
      return { instante: evento.instanteUtc, rotulo: 'fase', aproximado: false };
  }
}

/** "Melhor às 20:13", "Pico às 00:25", "Fase às 17:24": a linha curta das listas. */
export function linhaDoHorario(evento: EventoAstronomico, fuso: string): string {
  const { instante, rotulo } = horarioPrincipal(evento);
  const hora = formatarHorario(instante, fuso);
  if (rotulo === 'melhor horário') return `Melhor às ${hora}`;
  return `${rotulo.charAt(0).toUpperCase()}${rotulo.slice(1)} às ${hora}`;
}

const porcentagem = (fracao: number) => `${Math.round(fracao * 100)}%`;

/** Parágrafo "No seu céu": o que acontece no local da pessoa. */
export function textoNoSeuCeu(evento: EventoAstronomico, local: LocalDeObservacao): string {
  const { visibilidade } = evento;
  const motivo = visibilidade.motivo ? textosDoMotivo[visibilidade.motivo] : null;
  const hora = (d: Date | null) => (d ? formatarHorario(d, local.fuso) : null);

  switch (evento.tipo) {
    case 'eclipse': {
      if (!visibilidade.visivel) return motivo ?? 'O eclipse não passa pela sua cidade.';
      const maximo = hora(visibilidade.melhorHorarioUtc ?? evento.instanteUtc);
      if (evento.astro === 'sol') {
        if (evento.tipoNoLocal === 'total') return `Daqui o Sol fica todo coberto pela Lua por alguns minutos, por volta das ${maximo}.`;
        if (evento.tipoNoLocal === 'anular') return `Daqui a Lua passa inteira na frente do Sol e deixa um anel de luz, por volta das ${maximo}.`;
        const cobre = evento.fracaoDoSolCoberta;
        return cobre !== null
          ? `Daqui a Lua cobre cerca de ${porcentagem(cobre)} do Sol. O máximo é por volta das ${maximo}.`
          : `Daqui a Lua cobre uma parte do Sol. O máximo é por volta das ${maximo}.`;
      }
      if (evento.tipoDeEclipse === 'penumbral') return `A Lua escurece de leve. O máximo é por volta das ${maximo}.`;
      if (evento.tipoDeEclipse === 'total') return `A Lua fica toda dentro da sombra da Terra e ganha um tom avermelhado. O máximo é por volta das ${maximo}.`;
      return `Uma parte da Lua entra na sombra da Terra. O máximo é por volta das ${maximo}.`;
    }

    case 'fase-da-lua': {
      const nasce = hora(evento.luaNasceUtc);
      const lado = evento.aparencia.ladoIluminado === 'esquerda' ? 'esquerdo' : 'direito';
      if (evento.fase === 'nova') return 'A Lua fica entre a Terra e o Sol e não aparece no céu.';
      if (evento.tamanho === 'superlua')
        return `É uma Lua cheia mais perto da Terra que o normal, um pouco maior e mais brilhante.${nasce ? ` Ela nasce no leste às ${nasce}.` : ''}`;
      if (evento.tamanho === 'microlua') return `É uma Lua cheia mais longe da Terra que o normal, um pouco menor.${nasce ? ` Ela nasce no leste às ${nasce}.` : ''}`;
      if (evento.fase === 'cheia') return `A Lua aparece inteira iluminada e fica no céu a noite toda.${nasce ? ` Ela nasce no leste às ${nasce}.` : ''}`;
      const nome = nomesDasFases[evento.fase];
      const quando = evento.fase === 'quarto-crescente' ? 'Aparece à tarde e no começo da noite.' : 'Nasce perto da meia-noite e fica no céu pela manhã.';
      return `${nome}: metade da Lua iluminada, do lado ${lado}. ${quando}`;
    }

    case 'chuva-de-meteoros': {
      if (!visibilidade.visivel) return motivo ?? 'O ponto de onde os meteoros parecem sair fica abaixo do horizonte na sua cidade.';
      const taxa = evento.taxaPorHoraEstimada;
      const partes = [
        taxa !== null && taxa >= 1
          ? `No melhor horário dá para ver cerca de ${Math.round(taxa)} meteoros por hora, com céu bem escuro.`
          : 'É uma chuva fraca: podem passar muitos minutos sem nenhum meteoro.',
      ];
      if (evento.luaAtrapalha) partes.push(textosDoMotivo['lua-atrapalha']);
      else if (motivo && visibilidade.motivo !== 'poucos-meteoros') partes.push(motivo);
      return partes.join(' ');
    }
  }
}

/** Parágrafo "Como ver". No eclipse do Sol, é o aviso de proteção dos olhos. */
export function textoComoVer(evento: EventoAstronomico): string {
  switch (evento.tipo) {
    case 'eclipse':
      return evento.astro === 'sol'
        ? 'Nunca olhe direto para o Sol, nem de óculos escuros. Use óculos próprios para eclipse ou projete a imagem do Sol num papel.'
        : 'Não precisa de equipamento. Compare o brilho da Lua no começo da noite e no máximo.';
    case 'fase-da-lua':
      if (evento.fase === 'nova') return 'Noites sem Lua são as melhores para ver estrelas e a Via Láctea.';
      if (evento.fase === 'cheia') return 'Perto do horizonte ela parece ainda maior. Não precisa de equipamento.';
      return 'Dá para ver a olho nu. Com binóculo, as crateras aparecem melhor perto da linha entre a parte clara e a escura.';
    case 'chuva-de-meteoros':
      return 'Procure um lugar escuro, longe das luzes da cidade, deite e olhe para o céu aberto. Os olhos levam uns 20 minutos para se acostumar ao escuro.';
  }
}

/** O evento pede o aviso de proteção dos olhos (eclipse do Sol). */
export function exigeProtecao(evento: EventoAstronomico): boolean {
  return evento.tipo === 'eclipse' && evento.exigeProtecaoOcular;
}

export interface LinhaDaLista {
  id: string;
  dia: number;
  /** Mês curto: "fev". */
  mes: string;
  titulo: string;
  /** "sáb · Melhor às 20:13" */
  linha: string;
  dataPorExtenso: string;
  estado: EstadoDeVisibilidade;
}

/** Os dados de uma linha das listas de eventos, no fuso do local. */
export function linhaDaLista(evento: EventoAstronomico, fuso: string): LinhaDaLista {
  const { ano, mes, dia } = partesNoFuso(evento.instanteUtc, fuso);
  return {
    id: evento.id,
    dia,
    mes: MESES_CURTOS[mes - 1],
    titulo: evento.titulo,
    linha: `${DIAS_CURTOS[diaDaSemana(ano, mes, dia)]} · ${linhaDoHorario(evento, fuso)}`,
    dataPorExtenso: dataPorExtenso(evento.instanteUtc, fuso),
    estado: estadoDeVisibilidade(evento),
  };
}
