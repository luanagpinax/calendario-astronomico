import { LIMITE_EXPANDIDA, LIMITE_MEDIA, classeDaJanela } from './useClasseDaJanela';

describe('classeDaJanela', () => {
  it('celular em pé é compacta', () => {
    expect(classeDaJanela(360)).toBe('compacta');
    expect(classeDaJanela(LIMITE_MEDIA - 1)).toBe('compacta');
  });

  it('a partir de 600 dp é média (tablet em pé, dobrável aberto)', () => {
    expect(classeDaJanela(LIMITE_MEDIA)).toBe('media');
    expect(classeDaJanela(800)).toBe('media');
  });

  it('a partir de 840 dp é expandida (tablet deitado)', () => {
    expect(classeDaJanela(LIMITE_EXPANDIDA)).toBe('expandida');
    expect(classeDaJanela(1280)).toBe('expandida');
  });
});
