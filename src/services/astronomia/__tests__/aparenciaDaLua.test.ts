import { aparenciaDaLua } from '../fasesDaLua';
import { londres, saoPaulo } from './locais';

describe('aparência da Lua', () => {
  // Entre a Lua nova de 07/01 e o quarto crescente de 15/01 (USNO).
  const crescente = new Date('2027-01-11T22:00:00Z');
  // Entre o quarto minguante de 29/01 e a Lua nova de 06/02.
  const minguante = new Date('2027-02-02T09:00:00Z');

  it('dá o nome do dia a dia da fase', () => {
    expect(aparenciaDaLua(crescente, saoPaulo.latitude).nome).toBe('crescente');
    expect(aparenciaDaLua(minguante, saoPaulo.latitude).nome).toBe('minguante');
    expect(aparenciaDaLua(new Date('2027-01-22T12:17Z'), saoPaulo.latitude).nome).toBe('cheia');
  });

  it('no hemisfério sul a Lua crescente fica clara do lado esquerdo', () => {
    expect(aparenciaDaLua(crescente, saoPaulo.latitude)).toMatchObject({ hemisferio: 'sul', crescendo: true, ladoIluminado: 'esquerda' });
    expect(aparenciaDaLua(minguante, saoPaulo.latitude).ladoIluminado).toBe('direita');
  });

  it('no hemisfério norte é o contrário', () => {
    expect(aparenciaDaLua(crescente, londres.latitude).ladoIluminado).toBe('direita');
    expect(aparenciaDaLua(minguante, londres.latitude).ladoIluminado).toBe('esquerda');
  });

  it('a fração iluminada é quase 1 na cheia e quase 0 na nova', () => {
    expect(aparenciaDaLua(new Date('2027-01-22T12:17Z'), 0).fracaoIluminada).toBeGreaterThan(0.99);
    expect(aparenciaDaLua(new Date('2027-01-07T20:24Z'), 0).fracaoIluminada).toBeLessThan(0.01);
  });
});
