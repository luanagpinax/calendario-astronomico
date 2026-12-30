import { ErroDeLogin } from '@/services/auth/tipos';

import { errosDoServidor, validarNovaSenha } from './useRedefinirSenha';

describe('validarNovaSenha', () => {
  it('pede pelo menos 8 caracteres', () => {
    expect(validarNovaSenha('1234567').senha).toMatch(/8 caracteres/);
    expect(validarNovaSenha('12345678')).toEqual({});
  });
});

describe('errosDoServidor', () => {
  it('mostra a mesma senha de antes no campo', () => {
    expect(errosDoServidor(new ErroDeLogin('mesma-senha')).senha).toMatch(/diferente da anterior/);
  });

  it('mostra o link vencido na caixa de erro', () => {
    expect(errosDoServidor(new ErroDeLogin('link-vencido')).geral).toMatch(/venceu/);
  });
});
