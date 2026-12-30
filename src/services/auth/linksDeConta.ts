/**
 * Links de conta: os endereços que o Supabase usa para devolver a pessoa ao app.
 *
 * Em linguagem simples: quando alguém confirma o e-mail, pede uma senha nova
 * ou entra com o Google, o Supabase abre o app por um link como
 *   estrelario://#access_token=...&refresh_token=...&type=recovery
 * Os dois "tokens" são o crachá da sessão. Este arquivo só lê o link;
 * quem usa o crachá é o authService.
 */
import * as Linking from 'expo-linking';

/** O que o link pede, pelo campo "type" do Supabase. */
export type TipoDeLink = 'recuperacao' | 'confirmacao' | 'entrada';

export type LinkDeConta =
  | { tipo: TipoDeLink; tokenDeAcesso: string; tokenDeRenovacao: string }
  | { erro: string; codigo?: string };

/**
 * Endereço para onde o Supabase manda a pessoa de volta.
 * Todos os links de conta voltam para a raiz do app; o tipo vem dentro do link.
 * No Expo Go vira exp://.../--/ e no app instalado, estrelario://
 */
export function enderecoDeVolta(): string {
  return Linking.createURL('/');
}

function lerParametros(url: string): URLSearchParams {
  const juntos = new URLSearchParams();
  const [semFragmento, fragmento = ''] = url.split('#');
  const consulta = semFragmento.includes('?') ? semFragmento.slice(semFragmento.indexOf('?') + 1) : '';
  for (const parte of [consulta, fragmento]) {
    new URLSearchParams(parte).forEach((valor, chave) => juntos.set(chave, valor));
  }
  return juntos;
}

function paraTipo(tipoDoSupabase: string | null): TipoDeLink {
  if (tipoDoSupabase === 'recovery') return 'recuperacao';
  if (tipoDoSupabase === 'signup' || tipoDoSupabase === 'email' || tipoDoSupabase === 'email_change') return 'confirmacao';
  return 'entrada';
}

/** Lê um link aberto pelo sistema. Devolve null quando não é um link de conta. */
export function lerLinkDeConta(url: string | null | undefined): LinkDeConta | null {
  if (!url) return null;
  const parametros = lerParametros(url);

  const erro = parametros.get('error_description') ?? parametros.get('error');
  if (erro) return { erro, codigo: parametros.get('error_code') ?? undefined };

  const tokenDeAcesso = parametros.get('access_token');
  const tokenDeRenovacao = parametros.get('refresh_token');
  if (!tokenDeAcesso || !tokenDeRenovacao) return null;

  return { tipo: paraTipo(parametros.get('type')), tokenDeAcesso, tokenDeRenovacao };
}
