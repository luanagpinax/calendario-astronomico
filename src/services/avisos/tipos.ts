/**
 * Tipos dos avisos (notificações antes de cada evento).
 *
 * Os eventos são calculados no aparelho (services/astronomia). Os avisos só
 * precisam de poucos dados de cada um, descritos em EventoParaAviso. Assim esta
 * pasta não depende do formato interno dos cálculos: um adaptador converte.
 */

/**
 * Os quatro grupos da seção "Avisar sozinho". Mesmos valores da Categoria do
 * motor de eventos (services/astronomia/tipos.ts).
 */
export type TipoDeEvento = 'eclipses' | 'superluas' | 'fases-da-lua' | 'chuvas-de-meteoros';

export const tiposDeEvento: readonly TipoDeEvento[] = ['eclipses', 'superluas', 'fases-da-lua', 'chuvas-de-meteoros'];

/** As quatro opções de "Quando avisar". Mesmos valores do enum antecedencia_aviso do banco. */
export type Antecedencia = 'na_hora' | '1_hora' | '1_dia' | '1_semana';

export const antecedencias: readonly Antecedencia[] = ['na_hora', '1_hora', '1_dia', '1_semana'];

/** O que a pessoa escolheu na aba Avisos. Uma por conta. */
export interface PreferenciasDeAvisos {
  antecedencia: Antecedencia;
  /** Seção "Avisar sozinho": eventos destes tipos entram nos avisos sem tocar em um por um. */
  tipos: Record<TipoDeEvento, boolean>;
}

/** Padrões do protótipo, iguais aos do banco para conta nova. */
export const preferenciasPadrao: PreferenciasDeAvisos = {
  antecedencia: '1_dia',
  tipos: { eclipses: true, superluas: true, 'fases-da-lua': false, 'chuvas-de-meteoros': true },
};

/**
 * Escolhas feitas evento por evento (tabela avisos_por_evento).
 * true: a pessoa tocou em "Avisar antes". false: desligou um evento que tinha
 * entrado sozinho pelo tipo. Sem chave: vale o tipo.
 */
export type EscolhasPorEvento = Record<string, boolean>;

/** O mínimo que os avisos precisam saber de um evento calculado. */
export interface EventoParaAviso {
  /** Identificador estável, igual ao do banco: tipo-AAAA-MM-DD, em minúsculas. */
  id: string;
  /** Grupo do evento: uma superlua é "superluas", as outras fases são "fases-da-lua". */
  categoria: TipoDeEvento;
  /** Como aparece na tela e na notificação: "Eclipse solar anular". */
  titulo: string;
  /**
   * Instante que o aviso antecede, em UTC: o melhor horário no local,
   * ou o começo do evento quando não há melhor horário.
   */
  quando: Date;
  /** Se dá para ver do local escolhido. Um evento não visível ainda pode ser avisado ("Avisar mesmo assim"). */
  visivel: boolean;
}

/** Uma notificação já decidida, pronta para agendar no aparelho. */
export interface AvisoPlanejado {
  eventoId: string;
  /** Quando a notificação toca, em UTC. */
  tocaEm: Date;
  titulo: string;
  corpo: string;
}

/** Situação da permissão de notificações no Android. */
export type SituacaoDaPermissao =
  /** Ainda não pedimos (ou o Android deixa pedir de novo). */
  | 'perguntar'
  | 'permitida'
  /** A pessoa disse não de vez: só nas configurações do aparelho. */
  | 'bloqueada';
