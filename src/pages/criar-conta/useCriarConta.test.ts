import { ErroDeLogin } from '@/services/auth/tipos';

import { errosDoServidor, validarCriarConta } from './useCriarConta';

describe('validarCriarConta', () => {
  it('aceita nome, e-mail e senha de 8 caracteres', () => {
    expect(validarCriarConta('Marina', 'marina@exemplo.com', '12345678')).toEqual({});
  });

  it('pede o nome, um e-mail completo e a senha com 8 caracteres', () => {
    expect(validarCriarConta('  ', 'marina@', '1234567')).toEqual({
      nome: 'Diga como podemos te chamar.',
      email: 'Digite um e-mail completo, como nome@exemplo.com.',
      senha: 'A senha precisa ter pelo menos 8 caracteres.',
    });
  });
});

describe('errosDoServidor', () => {
  it('põe o e-mail já cadastrado no campo de e-mail', () => {
    expect(errosDoServidor(new ErroDeLogin('email-ja-cadastrado')).email).toMatch(/já tem conta/);
  });

  it('põe a senha fraca no campo de senha', () => {
    expect(errosDoServidor(new ErroDeLogin('senha-fraca')).senha).toMatch(/fácil de adivinhar/);
  });

  it('usa uma frase de criar conta para erros desconhecidos', () => {
    expect(errosDoServidor(new Error('x')).geral).toMatch(/criar a conta/);
  });
});
