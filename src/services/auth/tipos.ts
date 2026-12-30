/** Jeitos de entrar na conta. Com o mesmo e-mail, a mesma conta pode ter os dois. */
export type FormaDeEntrar = 'google' | 'email';

/** Pessoa logada, no formato que o app usa (sem os detalhes do Supabase). */
export interface Usuario {
  id: string;
  email: string;
  nome?: string;
  /** Formas de entrar ligadas a esta conta, mostradas em Ajustes. */
  formasDeEntrar?: FormaDeEntrar[];
}

export type CodigoDeErroDeLogin =
  | 'credenciais-invalidas'
  | 'email-nao-confirmado'
  | 'email-ja-cadastrado'
  | 'senha-fraca'
  | 'mesma-senha'
  | 'link-vencido'
  | 'muitas-tentativas'
  | 'sem-conexao'
  | 'nao-configurado'
  /** A pessoa fechou a janela do Google sem escolher a conta. Não é erro para mostrar. */
  | 'cancelado'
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

/** Resultado de criar conta: com a confirmação de e-mail ligada, a pessoa ainda não entra. */
export interface ContaCriada {
  usuario: Usuario | null;
  /** true quando o Supabase mandou um link de confirmação e a pessoa precisa abri-lo. */
  precisaConfirmarEmail: boolean;
}
