import { mensagemDoErro } from '../mensagensDeErro';
import { ErroDeLogin } from '../tipos';

describe('mensagemDoErro', () => {
  it('explica e-mail ou senha errados e lembra do Esqueci a senha', () => {
    expect(mensagemDoErro(new ErroDeLogin('credenciais-invalidas'))).toMatch(/não conferem.*Esqueci a senha/);
  });

  it('usa uma mensagem genérica para erros desconhecidos', () => {
    expect(mensagemDoErro(new Error('qualquer coisa'))).toMatch(/Não deu para entrar/);
  });

  it('não mostra nada quando a pessoa fecha a janela do Google', () => {
    expect(mensagemDoErro(new ErroDeLogin('cancelado'))).toBeUndefined();
  });

  it('aceita uma frase própria da tela', () => {
    expect(mensagemDoErro(new Error('x'), { desconhecido: 'Outra frase.' })).toBe('Outra frase.');
  });
});
