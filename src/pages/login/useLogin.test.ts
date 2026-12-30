import { validarLogin } from './useLogin';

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
