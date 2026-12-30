/** Local de onde a pessoa olha o céu. Todos os horários do app saem no fuso dele. */
export interface LocalEscolhido {
  /** Como aparece na tela: "Campinas, SP" ou "Lisboa, Portugal". */
  nome: string;
  latitude: number;
  longitude: number;
  /** Fuso IANA, como "America/Sao_Paulo". */
  fuso: string;
}

/** Município da lista do IBGE (dados/municipios.json). */
export interface Cidade {
  nome: string;
  uf: string;
  latitude: number;
  longitude: number;
  fuso: string;
  capital: boolean;
}

export type CodigoDeErroDeLocalizacao =
  /** A pessoa disse não, mas o Android ainda deixa perguntar de novo. */
  | 'permissao-negada'
  /** A pessoa disse não de vez: só nas configurações do aparelho. */
  | 'permissao-bloqueada'
  /** A localização do aparelho está desligada. */
  | 'gps-desligado'
  /** O aparelho não achou a posição a tempo. */
  | 'demorou'
  | 'desconhecido';

export class ErroDeLocalizacao extends Error {
  constructor(
    public readonly codigo: CodigoDeErroDeLocalizacao,
    mensagemTecnica?: string,
  ) {
    super(mensagemTecnica ?? codigo);
    this.name = 'ErroDeLocalizacao';
  }
}
