import { buscarCidades } from '@/services/local/cidades';
import { ErroDeLocalizacao } from '@/services/local/tipos';

import { avisoDoErro, paraResultado } from './useEscolherLocal';

describe('avisoDoErro', () => {
  it('sugere a busca quando a pessoa nega a localização', () => {
    expect(avisoDoErro(new ErroDeLocalizacao('permissao-negada'))).toEqual({
      mensagem: 'Sem a localização, é só buscar sua cidade aqui embaixo.',
      podeAbrirConfiguracoes: false,
    });
  });

  it('oferece as configurações quando a permissão está bloqueada', () => {
    expect(avisoDoErro(new ErroDeLocalizacao('permissao-bloqueada')).podeAbrirConfiguracoes).toBe(true);
  });

  it('usa uma mensagem genérica para erros desconhecidos', () => {
    expect(avisoDoErro(new Error('x')).mensagem).toMatch(/Não deu para usar a localização/);
  });
});

describe('paraResultado', () => {
  it('monta a linha da lista com o nome e o fuso', () => {
    const [cuiaba] = buscarCidades('Cuiabá');
    const linha = paraResultado(cuiaba, new Date('2027-02-06T16:00:00Z'));
    expect(linha.nome).toBe('Cuiabá, MT');
    expect(linha.fuso).toBe('Fuso Cuiabá (UTC−4)');
    expect(linha.rotuloAcessivel).toBe('Cuiabá, MT. Fuso de Cuiabá');
    expect(linha.local).toMatchObject({ nome: 'Cuiabá, MT', fuso: 'America/Cuiaba' });
  });
});
