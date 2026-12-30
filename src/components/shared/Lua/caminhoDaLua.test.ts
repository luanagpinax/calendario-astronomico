import { caminhoDaParteClara } from './caminhoDaLua';

describe('caminhoDaParteClara', () => {
  test('Lua nova não tem parte clara; cheia é o disco inteiro', () => {
    expect(caminhoDaParteClara(0, 'esquerda', 50, 50, 40)).toBe('');
    expect(caminhoDaParteClara(1, 'esquerda', 50, 50, 40)).toContain('A40,40 0 1 1');
  });

  test('crescente no sul: borda clara pela esquerda (arco no sentido anti-horário)', () => {
    const d = caminhoDaParteClara(0.25, 'esquerda', 50, 50, 40);
    expect(d.startsWith('M50,10 A40,40 0 0 0 50,90')).toBe(true);
  });

  test('o mesmo no norte fica do lado direito', () => {
    const d = caminhoDaParteClara(0.25, 'direita', 50, 50, 40);
    expect(d.startsWith('M50,10 A40,40 0 0 1 50,90')).toBe(true);
  });

  test('quarto: terminador reto', () => {
    expect(caminhoDaParteClara(0.5, 'esquerda', 50, 50, 40)).toContain('A0.00,40');
  });
});
