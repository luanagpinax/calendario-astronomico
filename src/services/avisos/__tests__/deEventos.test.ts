import type { EventoAstronomico } from '../../astronomia';
import { paraEventoDeAviso } from '../deEventos';

describe('paraEventoDeAviso', () => {
  const base = {
    id: 'lua-cheia-2027-01-22',
    tipo: 'fase-da-lua',
    categoria: 'superluas',
    titulo: 'Superlua',
    instanteUtc: new Date('2027-01-22T20:17:00Z'),
  };

  it('usa o melhor horário no local quando existe', () => {
    const evento = {
      ...base,
      visibilidade: {
        visivel: true,
        qualidade: 'otima',
        melhorHorarioUtc: new Date('2027-01-22T23:00:00Z'),
        altitudeGraus: 30,
        motivo: null,
      },
    } as unknown as EventoAstronomico;
    expect(paraEventoDeAviso(evento)).toEqual({
      id: 'lua-cheia-2027-01-22',
      categoria: 'superluas',
      titulo: 'Superlua',
      quando: new Date('2027-01-22T23:00:00Z'),
      visivel: true,
    });
  });

  it('sem melhor horário, usa o horário principal', () => {
    const evento = {
      ...base,
      visibilidade: { visivel: false, qualidade: 'nao-visivel', melhorHorarioUtc: null, altitudeGraus: null, motivo: 'abaixo-do-horizonte' },
    } as unknown as EventoAstronomico;
    expect(paraEventoDeAviso(evento).quando).toEqual(base.instanteUtc);
    expect(paraEventoDeAviso(evento).visivel).toBe(false);
  });
});
