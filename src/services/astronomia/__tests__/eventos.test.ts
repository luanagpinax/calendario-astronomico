import { buscarEventoPorId, eventosDoAno, eventosNoPeriodo, type EventoEclipse, type EventoFaseDaLua } from '../eventos';
import { formatarHorario } from '../fuso';
import { saoPaulo } from './locais';

describe('motor de eventos: 2027 em São Paulo', () => {
  const eventos = eventosDoAno(saoPaulo, 2027);

  it('junta 49 fases da Lua, 5 eclipses e 29 chuvas de meteoros', () => {
    expect(eventos.filter((e) => e.tipo === 'fase-da-lua')).toHaveLength(49);
    expect(eventos.filter((e) => e.tipo === 'eclipse')).toHaveLength(5);
    expect(eventos.filter((e) => e.tipo === 'chuva-de-meteoros')).toHaveLength(29);
  });

  it('vem em ordem de data e cada evento tem um id único', () => {
    const instantes = eventos.map((e) => e.instanteUtc.getTime());
    expect(instantes).toEqual([...instantes].sort((a, b) => a - b));
    expect(new Set(eventos.map((e) => e.id)).size).toBe(eventos.length);
  });

  it('a Lua cheia de 22/01 vira "Superlua", na categoria superluas, e é bem visível na noite anterior', () => {
    const superlua = eventos.find((e): e is EventoFaseDaLua => e.id === 'lua-cheia-2027-01-22')!;
    expect(superlua).toMatchObject({ titulo: 'Superlua', categoria: 'superluas', tamanho: 'superlua' });
    expect(superlua.visibilidade).toMatchObject({ visivel: true, qualidade: 'boa' });
    const hora = Number(formatarHorario(superlua.visibilidade.melhorHorarioUtc!, saoPaulo.fuso).slice(0, 2));
    expect(hora <= 3 || hora >= 21).toBe(true);
    expect(superlua.luaNasceUtc).not.toBeNull();
  });

  it('a Lua nova não é visível', () => {
    const nova = eventos.find((e) => e.id === 'lua-nova-2027-01-07')!;
    expect(nova.visibilidade).toMatchObject({ visivel: false, motivo: 'lua-nova' });
  });

  it('o eclipse de 06/02 aparece como anular no mundo, parcial em São Paulo e pede proteção para os olhos', () => {
    const eclipse = eventos.find((e): e is EventoEclipse => e.id === 'eclipse-sol-2027-02-06')!;
    expect(eclipse).toMatchObject({ titulo: 'Eclipse solar anular', tipoNoLocal: 'parcial', exigeProtecaoOcular: true });
  });

  it('filtra por categoria', () => {
    const soEclipses = eventosNoPeriodo(saoPaulo, new Date('2027-01-01T03:00Z'), new Date('2028-01-01T03:00Z'), ['eclipses']);
    expect(soEclipses.map((e) => e.categoria)).toEqual(Array(5).fill('eclipses'));
    const soSuperluas = eventosNoPeriodo(saoPaulo, new Date('2027-01-01T03:00Z'), new Date('2028-01-01T03:00Z'), ['superluas']);
    expect(soSuperluas.map((e) => e.titulo)).toEqual(['Superlua', 'Superlua']);
  });

  it('recalcula qualquer evento a partir do id, para abrir o detalhe por um aviso', () => {
    for (const id of ['lua-cheia-2027-01-22', 'eclipse-lua-2027-08-17', 'chuva-geminidas-2027']) {
      expect(buscarEventoPorId(id, saoPaulo)?.id).toBe(id);
    }
    expect(buscarEventoPorId('qualquer-coisa', saoPaulo)).toBeNull();
  });
});
