import { eventosDoAno } from '@/services/astronomia';

import { rioDeJaneiro } from '../../astronomia/__tests__/locais';
import { estadoDeVisibilidade, horarioPrincipal, linhaDaLista, textoComoVer, textoNoSeuCeu } from '../apresentacao';
import { cenaDoEvento, coberturaSimulada, janelaDoRelogio } from '../cena';
import { coresDoCeu } from '../coresDoCeu';
import { contagemRegressiva, dataCurta, dataPorExtenso, diasAte, tituloDoMes } from '../datas';
import { imagemDoEvento } from '../imagens';
import { alturaDoSol, descreverPosicao, posicaoNoCeu } from '../posicaoNoCeu';

const SP = 'America/Sao_Paulo';
const eventos = eventosDoAno(rioDeJaneiro, 2027);
const eclipseAnular = eventos.find((e) => e.id === 'eclipse-sol-2027-02-06')!;
const superlua = eventos.find((e) => e.id === 'lua-cheia-2027-01-22')!;

describe('datas no fuso do local', () => {
  test('data por extenso e curta, no horário de Brasília', () => {
    // 06/02/2027 15:59 UTC = 12:59 em Brasília, sábado
    const maximo = new Date('2027-02-06T15:59:36Z');
    expect(dataPorExtenso(maximo, SP)).toBe('Sábado, 6 de fevereiro de 2027');
    expect(dataCurta(maximo, SP)).toBe('sáb, 6 fev');
    // Uma e meia da manhã em UTC ainda é o dia anterior em Brasília
    expect(dataCurta(new Date('2027-01-01T01:30:00Z'), SP)).toBe('qui, 31 dez');
  });

  test('contagem regressiva conta dias do calendário local', () => {
    const agora = new Date('2026-12-30T03:00:00Z'); // 30/12 00h em Brasília
    expect(diasAte(new Date('2026-12-30T12:00:00Z'), agora, SP)).toBe(0);
    expect(contagemRegressiva(new Date('2026-12-31T12:00:00Z'), agora, SP)).toBe('amanhã');
    expect(contagemRegressiva(new Date('2027-02-06T15:59:36Z'), agora, SP)).toBe('em 38 dias');
    expect(tituloDoMes(2027, 3)).toBe('Março de 2027');
  });
});

describe('posição no céu', () => {
  test('no máximo do eclipse de 06/02/2027 o Sol está alto no céu do Rio', () => {
    const sol = posicaoNoCeu({ tipo: 'sol' }, new Date('2027-02-06T15:59:36Z'), rioDeJaneiro);
    expect(sol.altitude).toBeGreaterThan(60);
    expect(descreverPosicao(sol)).toBe('Alto no céu');
  });

  test('a superlua de 22/01/2027 nasce no leste, com o céu escuro', () => {
    const nasce = superlua.tipo === 'fase-da-lua' ? superlua.luaNasceUtc! : new Date();
    const lua = posicaoNoCeu({ tipo: 'lua' }, new Date(nasce.getTime() + 30 * 60_000), rioDeJaneiro);
    expect(lua.altitude).toBeGreaterThan(0);
    expect(lua.altitude).toBeLessThan(20);
    expect(lua.azimute).toBeGreaterThan(45);
    expect(lua.azimute).toBeLessThan(135);
    expect(descreverPosicao(lua)).toMatch(/^Baixo, no (leste|nordeste|sudeste)$/);
    expect(alturaDoSol(new Date('2027-01-22T03:00:00Z'), rioDeJaneiro)).toBeLessThan(-30);
  });

  test('abaixo do horizonte', () => {
    expect(descreverPosicao({ altitude: -5, azimute: 100 })).toBe('Abaixo do horizonte');
  });
});

describe('cor do céu', () => {
  test('noite, dia e eclipse', () => {
    expect(coresDoCeu(-30).claridade).toBe(0);
    expect(coresDoCeu(40).claridade).toBe(1);
    expect(coresDoCeu(-30).zenite).toBe('#0B0A24');
    expect(coresDoCeu(60, 0.84).claridade).toBeLessThan(0.7);
  });
});

describe('cena e relógio do céu', () => {
  test('o desenho cobre o Sol no máximo calculado e nada no começo da janela', () => {
    if (eclipseAnular.tipo !== 'eclipse') throw new Error('esperava um eclipse');
    const max = eclipseAnular.visibilidade.melhorHorarioUtc ?? eclipseAnular.instanteUtc;
    const cena = cenaDoEvento(eclipseAnular, rioDeJaneiro, max);
    if (cena.astro.tipo !== 'sol') throw new Error('esperava o Sol');
    expect(cena.astro.cobertura).toBeCloseTo(eclipseAnular.fracaoDoSolCoberta!, 5);
    const janela = janelaDoRelogio(eclipseAnular)!;
    const antes = cenaDoEvento(eclipseAnular, rioDeJaneiro, janela.inicio);
    if (antes.astro.tipo === 'sol') expect(antes.astro.cobertura).toBe(0);
  });

  test('cobertura simulada cresce até o máximo e some depois do fim', () => {
    const ini = new Date('2027-02-06T14:00:00Z');
    const max = new Date('2027-02-06T16:00:00Z');
    const fim = new Date('2027-02-06T18:00:00Z');
    const meio = coberturaSimulada(new Date('2027-02-06T15:00:00Z'), max, ini, fim, 0.8);
    expect(meio).toBeGreaterThan(0);
    expect(meio).toBeLessThan(0.8);
    expect(coberturaSimulada(new Date('2027-02-06T19:00:00Z'), max, ini, fim, 0.8)).toBe(0);
  });

  test('Lua nova e chuva de meteoros não têm relógio', () => {
    const luaNova = eventos.find((e) => e.tipo === 'fase-da-lua' && e.fase === 'nova')!;
    const chuva = eventos.find((e) => e.tipo === 'chuva-de-meteoros')!;
    expect(janelaDoRelogio(luaNova)).toBeNull();
    expect(janelaDoRelogio(chuva)).toBeNull();
    expect(janelaDoRelogio(superlua)).not.toBeNull();
  });
});

describe('como os eventos aparecem', () => {
  test('eclipse anular no mundo é parcial no Rio, com cerca de 84% do Sol coberto', () => {
    expect(estadoDeVisibilidade(eclipseAnular)).toBe('parcial');
    expect(textoNoSeuCeu(eclipseAnular, rioDeJaneiro)).toMatch(/cerca de 8\d% do Sol/);
    expect(textoComoVer(eclipseAnular)).toMatch(/Nunca olhe direto para o Sol/);
    expect(imagemDoEvento(eclipseAnular).credito).toMatch(/NASA\/Paul Morris/);
  });

  test('a superlua é visível e a linha da lista usa o fuso do local', () => {
    expect(superlua.titulo).toBe('Superlua');
    expect(estadoDeVisibilidade(superlua)).toBe('visivel');
    const linha = linhaDaLista(superlua, SP);
    expect(linha.dia).toBe(22);
    expect(linha.mes).toBe('jan');
    expect(linha.linha).toMatch(/^sex · Melhor às \d{2}:\d{2}$/);
    expect(horarioPrincipal(superlua).rotulo).toBe('melhor horário');
  });

  test('Lua nova não é visível e mostra o horário da fase (USNO: 17:24 em Brasília)', () => {
    const luaNova = eventos.find((e) => e.id === 'lua-nova-2027-01-07')!;
    expect(estadoDeVisibilidade(luaNova)).toBe('nao-visivel');
    // O motor fica a até 2 minutos do USNO.
    expect(linhaDaLista(luaNova, SP).linha).toMatch(/^qui · Fase às 17:2[3-6]$/);
  });
});
