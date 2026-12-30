/**
 * Tipos comuns do motor de eventos. Nada aqui sabe que existe tela.
 */

/** Onde a pessoa está. É compatível com o LocalEscolhido da sessão. */
export interface LocalDeObservacao {
  latitude: number;
  longitude: number;
  /** Fuso IANA, como "America/Sao_Paulo". Só serve para exibir e para agrupar por dia. */
  fuso: string;
  /** Altura em metros acima do nível do mar. Sem ela, usa 0. */
  altitudeMetros?: number;
}

/** Grupos que a pessoa liga e desliga nos avisos e no filtro do calendário. */
export type Categoria = 'fases-da-lua' | 'superluas' | 'eclipses' | 'chuvas-de-meteoros';

export type QualidadeDaVisibilidade = 'otima' | 'boa' | 'fraca' | 'nao-visivel';

/**
 * Por que um evento não é visível ou é fraco. São códigos; a frase em
 * português fica em textos.ts, para o ViewModel usar.
 */
export type MotivoDaVisibilidade =
  | 'lua-nova'
  | 'abaixo-do-horizonte'
  | 'radiante-baixo'
  | 'lua-atrapalha'
  | 'poucos-meteoros'
  | 'fora-da-faixa-do-eclipse'
  | 'sem-ceu-escuro'
  | 'so-de-dia';

export interface Visibilidade {
  visivel: boolean;
  qualidade: QualidadeDaVisibilidade;
  /** Melhor momento para olhar, em UTC. Null quando não é visível. */
  melhorHorarioUtc: Date | null;
  /** Altura do astro (ou do radiante) acima do horizonte nesse momento, em graus. */
  altitudeGraus: number | null;
  /** Por que não é visível, ou o que atrapalha. Null quando está tudo bem. */
  motivo: MotivoDaVisibilidade | null;
}
