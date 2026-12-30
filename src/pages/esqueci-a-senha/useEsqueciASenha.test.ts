import { validarEsqueciASenha } from './useEsqueciASenha';

describe('validarEsqueciASenha', () => {
  it('aceita um e-mail completo', () => {
    expect(validarEsqueciASenha(' marina@exemplo.com ')).toEqual({});
  });

  it('pede um e-mail completo', () => {
    expect(validarEsqueciASenha('marina').email).toMatch(/e-mail completo/);
  });
});
