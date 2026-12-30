import { pontoNoDomo, semearEstrelas } from './geometria';

describe('geometria do Domo', () => {
  test('leste à direita, oeste à esquerda, zênite no topo', () => {
    expect(pontoNoDomo({ altitude: 0, azimute: 90 }, 400, 400, 100).x).toBeGreaterThan(300);
    expect(pontoNoDomo({ altitude: 0, azimute: 270 }, 400, 400, 100).x).toBeLessThan(100);
    expect(pontoNoDomo({ altitude: 90, azimute: 0 }, 400, 400, 100).y).toBe(100);
  });

  test('estrelas sempre no mesmo lugar', () => {
    expect(semearEstrelas(5, 100)).toEqual(semearEstrelas(5, 100));
  });
});
