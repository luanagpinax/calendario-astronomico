/**
 * Model da conta: criar conta, entrar, sair, senha nova e sessão.
 * As telas não falam com o Supabase direto; passam por aqui.
 *
 * "Mesmo e-mail, mesma conta": o Supabase junta sozinho o login do Google
 * e o de e-mail e senha quando o e-mail é o mesmo e já foi confirmado.
 * Por isso a confirmação de e-mail fica ligada no Supabase.
 */
import type { AuthError, Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';

import { obterSupabase, SupabaseNaoConfigurado, supabaseConfigurado } from '../supabase/cliente';
import { enderecoDeVolta, lerLinkDeConta, type TipoDeLink } from './linksDeConta';
import { ErroDeLogin, type ContaCriada, type FormaDeEntrar, type Usuario } from './tipos';

// Fecha a janela do Google quando ela volta para o app (necessário no Android e na web).
WebBrowser.maybeCompleteAuthSession();

/**
 * Formas de entrar da conta, lidas do que o Supabase guarda em app_metadata
 * ("providers": ["email", "google"]). Provedores que o app não usa ficam de fora.
 */
export function formasDeEntrarDe(user: Pick<User, 'app_metadata'>): FormaDeEntrar[] {
  const { providers, provider } = user.app_metadata ?? {};
  const lista: unknown[] = Array.isArray(providers) ? providers : provider ? [provider] : [];
  const formas: FormaDeEntrar[] = [];
  if (lista.includes('google')) formas.push('google');
  if (lista.includes('email')) formas.push('email');
  return formas;
}

function paraUsuario(user: User): Usuario {
  const nome = user.user_metadata?.nome ?? user.user_metadata?.full_name ?? user.user_metadata?.name;
  const formas = formasDeEntrarDe(user);
  return {
    id: user.id,
    email: user.email ?? '',
    nome: typeof nome === 'string' ? nome : undefined,
    ...(formas.length > 0 && { formasDeEntrar: formas }),
  };
}

/** Traduz os erros do Supabase para códigos do app. As frases ficam nos ViewModels. */
export function traduzirErro(erro: unknown): ErroDeLogin {
  if (erro instanceof ErroDeLogin) return erro;
  if (erro instanceof SupabaseNaoConfigurado) return new ErroDeLogin('nao-configurado', erro.message);

  const { code, message, name } = (erro ?? {}) as Partial<AuthError>;
  switch (code) {
    case 'invalid_credentials':
      return new ErroDeLogin('credenciais-invalidas', message);
    case 'email_not_confirmed':
      return new ErroDeLogin('email-nao-confirmado', message);
    case 'user_already_exists':
    case 'email_exists':
      return new ErroDeLogin('email-ja-cadastrado', message);
    case 'weak_password':
      return new ErroDeLogin('senha-fraca', message);
    case 'same_password':
      return new ErroDeLogin('mesma-senha', message);
    case 'otp_expired':
    case 'flow_state_expired':
    case 'bad_jwt':
    case 'session_not_found':
      return new ErroDeLogin('link-vencido', message);
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new ErroDeLogin('muitas-tentativas', message);
    case 'provider_disabled':
    case 'email_provider_disabled':
    case 'signup_disabled':
    // Erros do banco (PostgREST), como em excluirConta:
    case 'PGRST202': // a função não existe: o banco ainda não recebeu a migração
      return new ErroDeLogin('nao-configurado', message);
    case '42501': // o banco não reconheceu a pessoa como logada
    case 'PGRST301': // sessão vencida
    case 'PGRST303':
      return new ErroDeLogin('link-vencido', message);
  }
  if (name === 'AuthRetryableFetchError' || message?.includes('Network request failed')) {
    return new ErroDeLogin('sem-conexao', message);
  }
  return new ErroDeLogin('desconhecido', message);
}

async function tentar<T>(acao: () => Promise<T>): Promise<T> {
  try {
    return await acao();
  } catch (erro) {
    throw traduzirErro(erro);
  }
}

export function entrarComEmail(email: string, senha: string): Promise<Usuario> {
  return tentar(async () => {
    const { data, error } = await obterSupabase().auth.signInWithPassword({ email, password: senha });
    if (error) throw error;
    return paraUsuario(data.user);
  });
}

/**
 * Cria a conta com e-mail e senha. Com a confirmação de e-mail ligada,
 * a pessoa só entra depois de abrir o link que o Supabase manda.
 */
export function criarConta(nome: string, email: string, senha: string): Promise<ContaCriada> {
  return tentar(async () => {
    const { data, error } = await obterSupabase().auth.signUp({
      email,
      password: senha,
      options: { data: { nome }, emailRedirectTo: enderecoDeVolta() },
    });
    if (error) throw error;

    // Com a confirmação ligada, o Supabase não diz que o e-mail já existe (para
    // ninguém descobrir quem tem conta): devolve um usuário sem nenhuma forma de entrar.
    if (data.user && data.user.identities?.length === 0) throw new ErroDeLogin('email-ja-cadastrado');

    return {
      usuario: data.session ? paraUsuario(data.session.user) : null,
      precisaConfirmarEmail: !data.session,
    };
  });
}

/** Manda de novo o link de confirmação de uma conta recém-criada. */
export function reenviarConfirmacao(email: string): Promise<void> {
  return tentar(async () => {
    const { error } = await obterSupabase().auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: enderecoDeVolta() },
    });
    if (error) throw error;
  });
}

/**
 * Pede o link para criar uma senha nova. A resposta é a mesma exista
 * a conta ou não, para ninguém descobrir quem tem conta pelo app.
 */
export function pedirNovaSenha(email: string): Promise<void> {
  return tentar(async () => {
    const { error } = await obterSupabase().auth.resetPasswordForEmail(email, { redirectTo: enderecoDeVolta() });
    if (error) throw error;
  });
}

/** Troca a senha da pessoa logada (usada depois do link de senha nova). */
export function definirNovaSenha(senha: string): Promise<void> {
  return tentar(async () => {
    const { error } = await obterSupabase().auth.updateUser({ password: senha });
    if (error) throw error;
  });
}

// O mesmo link pode chegar duas vezes (pela janela do Google e pelo sistema),
// e cada token só pode ser usado uma vez: a segunda chamada recebe a mesma resposta.
const linksEmUso = new Map<string, Promise<ResultadoDoLink>>();

export type ResultadoDoLink = { tipo: TipoDeLink; usuario: Usuario } | null;

/**
 * Usa um link de conta aberto pelo sistema (confirmação de e-mail, senha nova
 * ou volta do Google) para iniciar a sessão. Devolve null se não for um link de conta.
 */
export async function abrirLinkDeConta(url: string | null | undefined): Promise<ResultadoDoLink> {
  const link = lerLinkDeConta(url);
  if (!link) return null;
  if ('erro' in link) {
    throw new ErroDeLogin(link.codigo === 'otp_expired' ? 'link-vencido' : 'desconhecido', link.erro);
  }

  const emUso = linksEmUso.get(link.tokenDeRenovacao);
  if (emUso) return emUso;

  const uso = tentar(async () => {
    const { data, error } = await obterSupabase().auth.setSession({
      access_token: link.tokenDeAcesso,
      refresh_token: link.tokenDeRenovacao,
    });
    if (error) throw error;
    if (!data.user) throw new ErroDeLogin('link-vencido');
    return { tipo: link.tipo, usuario: paraUsuario(data.user) };
  });
  linksEmUso.set(link.tokenDeRenovacao, uso);
  return uso;
}

/**
 * Login com o Google pela janela do próprio Google (Custom Tabs no Android).
 * Precisa do provedor Google ligado no Supabase, com o cliente OAuth do Google Cloud.
 */
export function entrarComGoogle(): Promise<Usuario> {
  return tentar(async () => {
    const volta = enderecoDeVolta();
    const { data, error } = await obterSupabase().auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: volta,
        skipBrowserRedirect: true,
        // Mostra a lista de contas do Google mesmo quando só há uma no aparelho.
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw error;

    const resultado = await WebBrowser.openAuthSessionAsync(data.url, volta);
    if (resultado.type !== 'success') throw new ErroDeLogin('cancelado');

    const link = await abrirLinkDeConta(resultado.url);
    if (!link) throw new ErroDeLogin('desconhecido', 'O Google voltou sem sessão.');
    return link.usuario;
  });
}

export async function sair(): Promise<void> {
  if (!supabaseConfigurado()) return;
  await obterSupabase().auth.signOut();
}

/**
 * Exclui a conta de quem está logado e tudo o que é dela no servidor
 * (perfil, local, preferências e avisos). Não dá para desfazer.
 *
 * Em linguagem simples: o app pede ao banco para rodar a função
 * excluir_minha_conta (docs/banco-de-dados.md). Ela só apaga a conta de quem
 * chamou, e as tabelas ligadas à conta apagam junto. Depois, o app esquece a
 * sessão guardada no aparelho; o pedido de saída ao servidor não é feito porque
 * a conta já não existe lá.
 */
export function excluirConta(): Promise<void> {
  return tentar(async () => {
    const supabase = obterSupabase();
    const { error } = await supabase.rpc('excluir_minha_conta');
    if (error) throw error;
    await supabase.auth.signOut({ scope: 'local' });
  });
}

/** Sessão guardada no aparelho, se houver. É ela que mantém a pessoa conectada ao reabrir o app. */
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
