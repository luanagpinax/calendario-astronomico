/** Pessoa logada, no formato que o app usa (sem os detalhes do Supabase). */
export interface Usuario {
  id: string;
  email: string;
  nome?: string;
}

export type CodigoDeErroDeLogin =
  | 'credenciais-invalidas'
  | 'email-nao-confirmado'
  | 'sem-conexao'
  | 'nao-configurado'
  | 'desconhecido';

export class ErroDeLogin extends Error {
  constructor(
    public readonly codigo: CodigoDeErroDeLogin,
    mensagemTecnica?: string,
  ) {
    super(mensagemTecnica ?? codigo);
    this.name = 'ErroDeLogin';
  }
}
