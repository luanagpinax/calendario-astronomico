import {
  avisoLigado,
  corpoDoAviso,
  eventosComAviso,
  momentoDoAviso,
  planejarAvisos,
  quandoPorExtenso,
} from '../regras';
import { preferenciasPadrao, type EventoParaAviso, type PreferenciasDeAvisos } from '../tipos';

const sp = 'America/Sao_Paulo';

/** Eclipse solar anular de 06/02/2027, máximo no Brasil por volta das 13h de Brasília (16h UTC). */
const eclipse: EventoParaAviso = {
  id: 'eclipse-sol-2027-02-06',
  categoria: 'eclipses',
  titulo: 'Eclipse solar anular',
  quando: new Date('2027-02-06T15:59:00Z'),
  visivel: true,
};

const luaCheia: EventoParaAviso = {
  id: 'lua-cheia-2027-01-22',
  categoria: 'fases-da-lua',
  titulo: 'Lua cheia',
  quando: new Date('2027-01-22T22:00:00Z'),
  visivel: true,
};

const comAntecedencia = (antecedencia: PreferenciasDeAvisos['antecedencia']): PreferenciasDeAvisos => ({
  ...preferenciasPadrao,
  antecedencia,
});

describe('avisoLigado', () => {
  it('segue o tipo quando a pessoa não mexeu no evento', () => {
    expect(avisoLigado(eclipse, preferenciasPadrao, {})).toBe(true);
    expect(avisoLigado(luaCheia, preferenciasPadrao, {})).toBe(false);
  });

  it('a escolha do evento vence o tipo, nos dois sentidos', () => {
    expect(avisoLigado(eclipse, preferenciasPadrao, { [eclipse.id]: false })).toBe(false);
    expect(avisoLigado(luaCheia, preferenciasPadrao, { [luaCheia.id]: true })).toBe(true);
  });
});

describe('momentoDoAviso', () => {
  const agora = new Date('2027-01-01T12:00:00Z');

  it('desconta a antecedência escolhida', () => {
    expect(momentoDoAviso(eclipse.quando, '1_dia', agora)?.toISOString()).toBe('2027-02-05T15:59:00.000Z');
    expect(momentoDoAviso(eclipse.quando, '1_semana', agora)?.toISOString()).toBe('2027-01-30T15:59:00.000Z');
    expect(momentoDoAviso(eclipse.quando, '1_hora', agora)?.toISOString()).toBe('2027-02-06T14:59:00.000Z');
    expect(momentoDoAviso(eclipse.quando, 'na_hora', agora)?.toISOString()).toBe('2027-02-06T15:59:00.000Z');
  });

  it('se ligou tarde para a antecedência, avisa na hora do evento', () => {
    const tresHorasAntes = new Date('2027-02-06T12:59:00Z');
    expect(momentoDoAviso(eclipse.quando, '1_dia', tresHorasAntes)?.toISOString()).toBe('2027-02-06T15:59:00.000Z');
  });

  it('evento que já passou não ganha aviso', () => {
    expect(momentoDoAviso(eclipse.quando, '1_dia', new Date('2027-02-07T00:00:00Z'))).toBeNull();
  });
});

describe('textos no fuso do local', () => {
  it('fala de hoje, amanhã ou da data, na hora do local', () => {
    expect(quandoPorExtenso(eclipse.quando, new Date('2027-02-06T11:00:00Z'), sp)).toBe('Hoje às 12:59');
    expect(quandoPorExtenso(eclipse.quando, new Date('2027-02-05T15:59:00Z'), sp)).toBe('Amanhã às 12:59');
    expect(quandoPorExtenso(eclipse.quando, new Date('2027-01-30T15:59:00Z'), sp)).toBe('Sábado, 6 de fevereiro, às 12:59');
  });

  it('usa o dia do local, não o do UTC', () => {
    // 22h UTC do dia 22 = 19h em São Paulo do mesmo dia; 02h UTC do dia 23 = 23h do dia 22.
    const noite = new Date('2027-01-23T02:00:00Z');
    expect(quandoPorExtenso(noite, new Date('2027-01-22T12:00:00Z'), sp)).toBe('Hoje às 23:00');
  });

  it('o mesmo evento sai na hora de cada fuso', () => {
    expect(quandoPorExtenso(eclipse.quando, new Date('2027-02-06T11:00:00Z'), 'America/Manaus')).toBe('Hoje às 11:59');
  });

  it('avisa quando não dá para ver do local', () => {
    const tocaEm = new Date('2027-02-05T15:59:00Z');
    expect(corpoDoAviso(eclipse, tocaEm, sp)).toBe('Amanhã às 12:59.');
    expect(corpoDoAviso({ ...eclipse, visivel: false }, tocaEm, sp)).toBe('Amanhã às 12:59. Não dá para ver do seu local.');
    expect(corpoDoAviso(eclipse, eclipse.quando, sp)).toBe('É agora: o melhor horário é 12:59.');
  });
});

describe('planejarAvisos', () => {
  const agora = new Date('2027-01-01T12:00:00Z');

  it('agenda só os ligados, em ordem, com texto pronto', () => {
    const planejados = planejarAvisos({
      eventos: [eclipse, luaCheia],
      preferencias: comAntecedencia('1_dia'),
      escolhas: {},
      fuso: sp,
      agora,
    });
    expect(planejados).toEqual([
      {
        eventoId: eclipse.id,
        tocaEm: new Date('2027-02-05T15:59:00Z'),
        titulo: 'Eclipse solar anular',
        corpo: 'Amanhã às 12:59.',
      },
    ]);
  });

  it('respeita o limite e ignora ids repetidos', () => {
    const muitos = Array.from({ length: 10 }, (_, i) => ({
      ...luaCheia,
      id: `lua-cheia-2027-${String(i + 1).padStart(2, '0')}-22`,
      quando: new Date(Date.UTC(2027, i, 22, 22)),
    }));
    const planejados = planejarAvisos({
      eventos: [...muitos, muitos[0]],
      preferencias: { ...preferenciasPadrao, tipos: { ...preferenciasPadrao.tipos, 'fases-da-lua': true } },
      escolhas: {},
      fuso: sp,
      agora,
      limite: 3,
    });
    expect(planejados.map((p) => p.eventoId)).toEqual(muitos.slice(0, 3).map((e) => e.id));
  });

  it('eventosComAviso lista os futuros ligados, por data', () => {
    const lista = eventosComAviso([eclipse, luaCheia], preferenciasPadrao, { [luaCheia.id]: true }, agora);
    expect(lista.map((e) => e.id)).toEqual([luaCheia.id, eclipse.id]);
  });
});
