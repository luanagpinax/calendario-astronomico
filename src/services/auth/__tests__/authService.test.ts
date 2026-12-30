/**
 * Testes do Model da conta com um Supabase de mentira: conferem que cada
 * resposta do Supabase vira o resultado ou o código de erro certo.
 */
const mockAuth = {
  signUp: jest.fn(),
  resend: jest.fn(),
  resetPasswordForEmail: jest.fn(),
  updateUser: jest.fn(),
  setSession: jest.fn(),
  signInWithOAuth: jest.fn(),
};

jest.mock('../../supabase/cliente', () => ({
  obterSupabase: () => ({ auth: mockAuth }),
  supabaseConfigurado: () => true,
  SupabaseNaoConfigurado: class extends Error {},
}));

jest.mock('expo-web-browser', () => ({
  maybeCompleteAuthSession: jest.fn(),
  openAuthSessionAsync: jest.fn(),
}));

jest.mock('expo-linking', () => ({ createURL: () => 'estrelario://' }));

import * as WebBrowser from 'expo-web-browser';

import {
  abrirLinkDeConta,
  criarConta,
  definirNovaSenha,
  entrarComGoogle,
  pedirNovaSenha,
  traduzirErro,
} from '../authService';
import { ErroDeLogin } from '../tipos';

const usuarioDoSupabase = { id: 'u1', email: 'marina@exemplo.com', user_metadata: { nome: 'Marina' }, identities: [{}] };

function codigoDe(promessa: Promise<unknown>) {
  return promessa.then(
    () => 'sem erro',
    (erro: ErroDeLogin) => erro.codigo,
  );
}

beforeEach(() => jest.clearAllMocks());

describe('criarConta', () => {
  it('pede confirmação de e-mail quando o Supabase não abre a sessão', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { user: usuarioDoSupabase, session: null }, error: null });
    await expect(criarConta('Marina', 'marina@exemplo.com', 'segredo123')).resolves.toEqual({
      usuario: null,
      precisaConfirmarEmail: true,
    });
    expect(mockAuth.signUp).toHaveBeenCalledWith({
      email: 'marina@exemplo.com',
      password: 'segredo123',
      options: { data: { nome: 'Marina' }, emailRedirectTo: 'estrelario://' },
    });
  });

  it('entra direto quando a confirmação está desligada', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { user: usuarioDoSupabase, session: { user: usuarioDoSupabase } }, error: null });
    await expect(criarConta('Marina', 'marina@exemplo.com', 'segredo123')).resolves.toEqual({
      usuario: { id: 'u1', email: 'marina@exemplo.com', nome: 'Marina' },
      precisaConfirmarEmail: false,
    });
  });

  it('percebe o e-mail já cadastrado mesmo quando o Supabase disfarça', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { user: { ...usuarioDoSupabase, identities: [] }, session: null }, error: null });
    await expect(codigoDe(criarConta('Marina', 'marina@exemplo.com', 'segredo123'))).resolves.toBe('email-ja-cadastrado');
  });

  it('traduz a senha fraca', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { user: null, session: null }, error: { code: 'weak_password', message: 'x' } });
    await expect(codigoDe(criarConta('Marina', 'marina@exemplo.com', '12345678'))).resolves.toBe('senha-fraca');
  });
});

describe('pedirNovaSenha e definirNovaSenha', () => {
  it('manda o link de volta para o app', async () => {
    mockAuth.resetPasswordForEmail.mockResolvedValue({ error: null });
    await pedirNovaSenha('marina@exemplo.com');
    expect(mockAuth.resetPasswordForEmail).toHaveBeenCalledWith('marina@exemplo.com', { redirectTo: 'estrelario://' });
  });

  it('avisa quando foram muitos pedidos seguidos', async () => {
    mockAuth.resetPasswordForEmail.mockResolvedValue({ error: { code: 'over_email_send_rate_limit', message: 'x' } });
    await expect(codigoDe(pedirNovaSenha('marina@exemplo.com'))).resolves.toBe('muitas-tentativas');
  });

  it('recusa a mesma senha de antes', async () => {
    mockAuth.updateUser.mockResolvedValue({ error: { code: 'same_password', message: 'x' } });
    await expect(codigoDe(definirNovaSenha('segredo123'))).resolves.toBe('mesma-senha');
  });
});

describe('abrirLinkDeConta', () => {
  it('abre a sessão com os tokens do link de senha nova', async () => {
    mockAuth.setSession.mockResolvedValue({ data: { user: usuarioDoSupabase }, error: null });
    await expect(abrirLinkDeConta('estrelario://#access_token=a1&refresh_token=r1&type=recovery')).resolves.toEqual({
      tipo: 'recuperacao',
      usuario: { id: 'u1', email: 'marina@exemplo.com', nome: 'Marina' },
    });
    expect(mockAuth.setSession).toHaveBeenCalledWith({ access_token: 'a1', refresh_token: 'r1' });
  });

  it('usa cada link uma vez só, mesmo que ele chegue duas vezes', async () => {
    mockAuth.setSession.mockResolvedValue({ data: { user: usuarioDoSupabase }, error: null });
    const url = 'estrelario://#access_token=a2&refresh_token=r2';
    const [primeira, segunda] = await Promise.all([abrirLinkDeConta(url), abrirLinkDeConta(url)]);
    expect(primeira).toEqual(segunda);
    expect(mockAuth.setSession).toHaveBeenCalledTimes(1);
  });

  it('avisa quando o link venceu', async () => {
    await expect(codigoDe(abrirLinkDeConta('estrelario://#error_code=otp_expired&error_description=expired'))).resolves.toBe(
      'link-vencido',
    );
  });

  it('ignora links que não são de conta', async () => {
    await expect(abrirLinkDeConta('estrelario://inicio')).resolves.toBeNull();
  });
});

describe('entrarComGoogle', () => {
  beforeEach(() => {
    mockAuth.signInWithOAuth.mockResolvedValue({ data: { url: 'https://projeto.supabase.co/auth/v1/authorize' }, error: null });
  });

  it('entra com a conta que o Google devolveu', async () => {
    jest.mocked(WebBrowser.openAuthSessionAsync).mockResolvedValue({
      type: 'success',
      url: 'estrelario://#access_token=g1&refresh_token=gr1',
    });
    mockAuth.setSession.mockResolvedValue({
      data: { user: { id: 'u2', email: 'marina.alves@gmail.com', user_metadata: { full_name: 'Marina Alves' } } },
      error: null,
    });
    await expect(entrarComGoogle()).resolves.toEqual({ id: 'u2', email: 'marina.alves@gmail.com', nome: 'Marina Alves' });
    expect(mockAuth.signInWithOAuth).toHaveBeenCalledWith(
      expect.objectContaining({ provider: 'google', options: expect.objectContaining({ skipBrowserRedirect: true }) }),
    );
  });

  it('trata a janela fechada como cancelada', async () => {
    jest.mocked(WebBrowser.openAuthSessionAsync).mockResolvedValue({ type: 'cancel' } as WebBrowser.WebBrowserAuthSessionResult);
    await expect(codigoDe(entrarComGoogle())).resolves.toBe('cancelado');
  });

  it('avisa quando o Google não está ligado no Supabase', async () => {
    mockAuth.signInWithOAuth.mockResolvedValue({ data: {}, error: { code: 'provider_disabled', message: 'x' } });
    await expect(codigoDe(entrarComGoogle())).resolves.toBe('nao-configurado');
  });
});

describe('traduzirErro', () => {
  it('reconhece a falta de internet', () => {
    expect(traduzirErro({ name: 'AuthRetryableFetchError', message: 'Network request failed' }).codigo).toBe('sem-conexao');
  });
});
