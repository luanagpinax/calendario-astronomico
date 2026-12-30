import { buscarCidades, cidadeMaisProxima, distanciaEmKm, nomeDaCidade, normalizar } from '../cidades';

describe('normalizar', () => {
  it('tira acentos, maiúsculas e espaços a mais', () => {
    expect(normalizar('  São   José dos Campos ')).toBe('sao jose dos campos');
  });

  it('troca pontuação por espaço', () => {
    expect(normalizar('Recife, PE')).toBe('recife pe');
  });
});

describe('buscarCidades', () => {
  it('acha a cidade sem acento e em minúsculas', () => {
    expect(buscarCidades('sao paulo')[0]).toMatchObject({ nome: 'São Paulo', uf: 'SP', fuso: 'America/Sao_Paulo' });
  });

  it('põe a capital primeiro quando o nome se repete', () => {
    const [primeira, segunda] = buscarCidades('Rio Branco');
    expect(primeira).toMatchObject({ uf: 'AC', capital: true, fuso: 'America/Rio_Branco' });
    expect(segunda).toMatchObject({ uf: 'MT' });
  });

  it('filtra pelo estado quando a pessoa digita a sigla', () => {
    const resultados = buscarCidades('Tabatinga, SP');
    expect(resultados).toHaveLength(1);
    expect(resultados[0]).toMatchObject({ nome: 'Tabatinga', uf: 'SP' });
  });

  it('acha pelo começo de uma palavra do meio do nome', () => {
    expect(nomeDaCidade(buscarCidades('jose dos campos')[0])).toBe('São José dos Campos, SP');
  });

  it('prefere o nome que começa com o texto ao que só contém o texto', () => {
    const nomes = buscarCidades('natal').map((c) => c.nome);
    expect(nomes[0]).toBe('Natal');
  });

  it('não busca com menos de 2 letras', () => {
    expect(buscarCidades('r')).toEqual([]);
  });

  it('devolve lista vazia quando nada combina', () => {
    expect(buscarCidades('Xyzópolis')).toEqual([]);
  });

  it('respeita o limite de resultados', () => {
    expect(buscarCidades('sa', 5)).toHaveLength(5);
  });

  it('usa os fusos certos de cada região (Lei 12.876/2013)', () => {
    expect(buscarCidades('Cuiabá')[0].fuso).toBe('America/Cuiaba');
    expect(buscarCidades('Manaus')[0].fuso).toBe('America/Manaus');
    expect(buscarCidades('Tabatinga AM')[0].fuso).toBe('America/Eirunepe');
    expect(buscarCidades('Fernando de Noronha')[0].fuso).toBe('America/Noronha');
    expect(buscarCidades('Santarém PA')[0].fuso).toBe('America/Sao_Paulo');
  });
});

describe('cidadeMaisProxima', () => {
  it('acha Campinas a partir de um ponto no centro da cidade', () => {
    const { cidade, distanciaKm } = cidadeMaisProxima(-22.9056, -47.0608);
    expect(nomeDaCidade(cidade)).toBe('Campinas, SP');
    expect(distanciaKm).toBeLessThan(5);
  });

  it('dá uma distância grande para um ponto em Lisboa', () => {
    expect(cidadeMaisProxima(38.7223, -9.1393).distanciaKm).toBeGreaterThan(4000);
  });
});

describe('distanciaEmKm', () => {
  it('confere São Paulo–Rio de Janeiro (cerca de 360 km em linha reta)', () => {
    expect(distanciaEmKm(-23.5505, -46.6333, -22.9068, -43.1729)).toBeCloseTo(361, -1);
  });
});
