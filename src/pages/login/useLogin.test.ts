import { ErroDeLogin } from '@/services/auth/tipos';

import { mensagemDoErro, validarLogin } from './useLogin';

describe('validarLogin', () => {
  it('aceita e-mail e senha preenchidos', () => {
    expect(validarLogin('marina@exemplo.com', 'segredo123')).toEqual({});
  });

  it('ignora espaços nas pontas do e-mail', () => {
    expect(validarLogin('  marina@exemplo.com ', 'x')).toEqual({});
  });

  it('pede um e-mail completo', () => {
    expect(validarLogin('marina@exemplo', 'segredo123').email).toBe('Digite um e-mail completo, como nome@exemplo.com.');
  });

  it('pede a senha', () => {
    expect(validarLogin('marina@exemplo.com', '').senha).toBe('Digite sua senha.');
  });
});

describe('mensagemDoErro', () => {
  it('explica e-mail ou senha errados', () => {
    expect(mensagemDoErro(new ErroDeLogin('credenciais-invalidas'))).toMatch(/não conferem/);
  });

  it('usa uma mensagem genérica para erros desconhecidos', () => {
    expect(mensagemDoErro(new Error('qualquer coisa'))).toMatch(/Não deu para entrar/);
  });
});
