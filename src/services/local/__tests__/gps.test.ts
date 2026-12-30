import { localDasCoordenadas } from '../gps';

describe('localDasCoordenadas', () => {
  it('no Brasil, usa o município mais próximo e o fuso dele', () => {
    expect(localDasCoordenadas(-15.6014, -56.0979, undefined, 'Europe/Lisbon')).toEqual({
      nome: 'Cuiabá, MT',
      latitude: -15.6,
      longitude: -56.1,
      fuso: 'America/Cuiaba',
    });
  });

  it('arredonda a posição para cerca de 1 km (decisão da Luana)', () => {
    const local = localDasCoordenadas(-23.561684, -46.655981);
    expect(local.latitude).toBe(-23.56);
    expect(local.longitude).toBe(-46.66);
  });

  it('fora do Brasil, usa o endereço do Android e o fuso do aparelho', () => {
    const local = localDasCoordenadas(
      38.7223,
      -9.1393,
      { cidade: 'Lisboa', pais: 'Portugal', codigoDoPais: 'PT' },
      'Europe/Lisbon',
    );
    expect(local).toEqual({ nome: 'Lisboa, Portugal', latitude: 38.72, longitude: -9.14, fuso: 'Europe/Lisbon' });
  });

  it('fora do Brasil e sem endereço (sem internet), ainda devolve um local', () => {
    expect(localDasCoordenadas(38.7223, -9.1393, undefined, 'Europe/Lisbon')).toMatchObject({
      nome: 'Minha localização',
      fuso: 'Europe/Lisbon',
    });
  });

  it('confia no país do endereço perto da fronteira', () => {
    // Ciudad del Este, no Paraguai, fica a poucos km de Foz do Iguaçu.
    const local = localDasCoordenadas(
      -25.5097,
      -54.6111,
      { cidade: 'Ciudad del Este', pais: 'Paraguai', codigoDoPais: 'PY' },
      'America/Asuncion',
    );
    expect(local.nome).toBe('Ciudad del Este, Paraguai');
    expect(local.fuso).toBe('America/Asuncion');
  });
});
