/**
 * Excluir conta e formas de entrar, com um Supabase de mentira.
 */
const mockAuth = { signOut: jest.fn() };
const mockRpc = jest.fn();

jest.mock('../../supabase/cliente', () => ({
  obterSupabase: () => ({ auth: mockAuth, rpc: mockRpc }),
  supabaseConfigurado: () => true,
  SupabaseNaoConfigurado: class extends Error {},
}));

jest.mock('expo-web-browser', () => ({ maybeCompleteAuthSession: jest.fn(), openAuthSessionAsync: jest.fn() }));
jest.mock('expo-linking', () => ({ createURL: () => 'estrelario://' }));

import { excluirConta, formasDeEntrarDe, traduzirErro } from '../authService';
import type { ErroDeLogin } from '../tipos';

beforeEach(() => jest.clearAllMocks());

function codigoDe(promessa: Promise<unknown>) {
  return promessa.then(
    () => 'sem erro',
    (erro: ErroDeLogin) => erro.codigo,
  );
}

describe('excluirConta', () => {
  it('chama a função do banco e esquece a sessão só neste aparelho', async () => {
    mockRpc.mockResolvedValue({ data: null, error: null });
    mockAuth.signOut.mockResolvedValue({ error: null });
    await excluirConta();
    expect(mockRpc).toHaveBeenCalledWith('excluir_minha_conta');
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('não sai da conta quando o banco recusa', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { code: '42501', message: 'É preciso estar na conta' } });
    expect(await codigoDe(excluirConta())).toBe('link-vencido');
    expect(mockAuth.signOut).not.toHaveBeenCalled();
  });

  it('avisa que não está ligado quando o banco ainda não tem a função', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } });
    expect(await codigoDe(excluirConta())).toBe('nao-configurado');
  });

  it('reconhece a falta de internet', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { code: '', message: 'TypeError: Network request failed' } });
    expect(await codigoDe(excluirConta())).toBe('sem-conexao');
  });
});

describe('formasDeEntrarDe', () => {
  it('lê a lista de provedores do Supabase', () => {
    expect(formasDeEntrarDe({ app_metadata: { providers: ['email', 'google'] } })).toEqual(['google', 'email']);
  });

  it('usa o provedor único quando não há lista', () => {
    expect(formasDeEntrarDe({ app_metadata: { provider: 'google' } })).toEqual(['google']);
  });

  it('ignora provedores que o app não usa', () => {
    expect(formasDeEntrarDe({ app_metadata: { providers: ['github'] } })).toEqual([]);
  });
});

describe('traduzirErro com erros do banco', () => {
  it('trata sessão vencida do PostgREST como link vencido', () => {
    expect(traduzirErro({ code: 'PGRST301', message: 'JWT expired' }).codigo).toBe('link-vencido');
  });
});
