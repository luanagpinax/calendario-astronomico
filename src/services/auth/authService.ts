/**
 * Model do login: entrar, sair e acompanhar a sessão.
 * As telas não falam com o Supabase direto; passam por aqui.
 */
import type { AuthError, Session, User } from '@supabase/supabase-js';

import { obterSupabase, SupabaseNaoConfigurado, supabaseConfigurado } from '../supabase/cliente';
import { ErroDeLogin, type Usuario } from './tipos';

function paraUsuario(user: User): Usuario {
  const nome = user.user_metadata?.nome ?? user.user_metadata?.full_name;
  return { id: user.id, email: user.email ?? '', nome: typeof nome === 'string' ? nome : undefined };
}

function traduzirErro(erro: unknown): ErroDeLogin {
  if (erro instanceof ErroDeLogin) return erro;
  if (erro instanceof SupabaseNaoConfigurado) return new ErroDeLogin('nao-configurado', erro.message);

  const { code, message, name } = (erro ?? {}) as Partial<AuthError>;
  if (code === 'invalid_credentials') return new ErroDeLogin('credenciais-invalidas', message);
  if (code === 'email_not_confirmed') return new ErroDeLogin('email-nao-confirmado', message);
  if (name === 'AuthRetryableFetchError' || message?.includes('Network request failed')) {
    return new ErroDeLogin('sem-conexao', message);
  }
  return new ErroDeLogin('desconhecido', message);
}

export async function entrarComEmail(email: string, senha: string): Promise<Usuario> {
  try {
    const { data, error } = await obterSupabase().auth.signInWithPassword({ email, password: senha });
    if (error) throw error;
    return paraUsuario(data.user);
  } catch (erro) {
    throw traduzirErro(erro);
  }
}

/** Login com o Google: depende de um projeto no Google Cloud ligado ao Supabase. */
export async function entrarComGoogle(): Promise<Usuario> {
  throw new ErroDeLogin('nao-configurado', 'Login com o Google ainda não foi configurado.');
}

export async function sair(): Promise<void> {
  if (!supabaseConfigurado()) return;
  await obterSupabase().auth.signOut();
}

/** Sessão guardada no aparelho, se houver. */
export async function obterUsuarioAtual(): Promise<Usuario | null> {
  if (!supabaseConfigurado()) return null;
  const { data } = await obterSupabase().auth.getSession();
  return data.session ? paraUsuario(data.session.user) : null;
}

/** Avisa sempre que a pessoa entra ou sai. Devolve a função para parar de ouvir. */
export function observarSessao(aoMudar: (usuario: Usuario | null) => void): () => void {
  if (!supabaseConfigurado()) return () => {};
  const { data } = obterSupabase().auth.onAuthStateChange((_evento, sessao: Session | null) => {
    aoMudar(sessao ? paraUsuario(sessao.user) : null);
  });
  return () => data.subscription.unsubscribe();
}
