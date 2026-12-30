/**
 * Frases de erro das telas de conta, uma por código.
 * Ficam juntas porque Entrar, Criar conta, Esqueci a senha e Senha nova
 * mostram as mesmas. Cada ViewModel escolhe a frase e pode trocar alguma
 * para o contexto dele; o Model (authService) só devolve o código.
 */
import { tamanhoMinimoDaSenha } from './regras';
import { ErroDeLogin, type CodigoDeErroDeLogin } from './tipos';

export const mensagensDeErro: Record<CodigoDeErroDeLogin, string> = {
  'credenciais-invalidas': 'E-mail ou senha não conferem. Confira e tente de novo, ou toque em Esqueci a senha.',
  'email-nao-confirmado': 'Falta confirmar o seu e-mail. Abra o link que mandamos para ele e tente de novo.',
  'email-ja-cadastrado': 'Este e-mail já tem conta. Toque em Voltar e entre com ele.',
  'senha-fraca': 'Essa senha é fácil de adivinhar. Use pelo menos 8 caracteres, misturando letras e números.',
  'mesma-senha': 'A senha nova precisa ser diferente da anterior.',
  'link-vencido': 'Esse link venceu ou já foi usado. Peça um novo em Esqueci a senha.',
  'muitas-tentativas': 'Foram muitas tentativas seguidas. Espere um minuto e tente de novo.',
  'sem-conexao': 'Sem conexão com a internet. Confira o sinal e tente de novo.',
  'nao-configurado': 'Este jeito de entrar ainda não está ligado nesta versão do app.',
  cancelado: '',
  desconhecido: 'Não deu para entrar agora. Tente de novo em alguns instantes.',
};

/** Frases dos campos, conferidos no aparelho antes de chamar o servidor. */
export const mensagensDosCampos = {
  emailIncompleto: 'Digite um e-mail completo, como nome@exemplo.com.',
  senhaCurta: `A senha precisa ter pelo menos ${tamanhoMinimoDaSenha} caracteres.`,
} as const;

/**
 * Frase para mostrar na tela. Devolve undefined quando não há o que mostrar,
 * como quando a pessoa fecha a janela do Google.
 */
export function mensagemDoErro(
  erro: unknown,
  trocas: Partial<Record<CodigoDeErroDeLogin, string>> = {},
): string | undefined {
  const codigo = erro instanceof ErroDeLogin ? erro.codigo : 'desconhecido';
  return (trocas[codigo] ?? mensagensDeErro[codigo]) || undefined;
}
