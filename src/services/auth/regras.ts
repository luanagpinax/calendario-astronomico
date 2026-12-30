/** Regras dos campos de conta, as mesmas em todas as telas. */

const formatoDeEmail = /^\S+@\S+\.\S+$/;

/** E-mail com algo antes e depois do @ e um ponto no domínio. Ignora espaços nas pontas. */
export function emailValido(email: string): boolean {
  return formatoDeEmail.test(email.trim());
}

/** O protótipo pede 8; o Supabase aceita 6 por padrão, então a regra fica no app. */
export const tamanhoMinimoDaSenha = 8;

export function senhaValida(senha: string): boolean {
  return senha.length >= tamanhoMinimoDaSenha;
}
