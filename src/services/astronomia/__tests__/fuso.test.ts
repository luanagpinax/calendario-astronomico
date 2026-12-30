import { chaveDoDia, deslocamentoEmMinutos, formatarData, formatarHorario, inicioDoDiaNoFuso } from '../fuso';

describe('datas no fuso do local', () => {
  const maximoDoEclipse = new Date('2027-02-06T15:59:36Z');

  it('mostra o máximo do eclipse de 06/02 às 12:59 em Brasília, como no eventos-2027.md', () => {
    expect(formatarHorario(maximoDoEclipse, 'America/Sao_Paulo')).toBe('12:59');
    expect(formatarData(maximoDoEclipse, 'America/Sao_Paulo')).toBe('06/02/2027');
  });

  it('passa a data para o dia anterior quando a hora local ainda é de ontem', () => {
    // Quarto minguante de março: 30/03 00:54 UTC é 29/03 21:54 em Brasília.
    expect(chaveDoDia(new Date('2027-03-30T00:54:00Z'), 'America/Sao_Paulo')).toBe('2027-03-29');
  });

  it('sabe o deslocamento de Brasília (−3 h) e de Londres no verão (+1 h)', () => {
    expect(deslocamentoEmMinutos(maximoDoEclipse, 'America/Sao_Paulo')).toBe(-180);
    expect(deslocamentoEmMinutos(new Date('2027-07-01T12:00:00Z'), 'Europe/London')).toBe(60);
  });

  it('acha a meia-noite local em UTC, inclusive em dia de mudança de horário', () => {
    expect(inicioDoDiaNoFuso(2027, 1, 1, 'America/Sao_Paulo').toISOString()).toBe('2027-01-01T03:00:00.000Z');
    // Londres entra no horário de verão em 28/03/2027 às 01:00 UTC; a meia-noite ainda é no horário de inverno.
    expect(inicioDoDiaNoFuso(2027, 3, 28, 'Europe/London').toISOString()).toBe('2027-03-28T00:00:00.000Z');
    expect(inicioDoDiaNoFuso(2027, 3, 29, 'Europe/London').toISOString()).toBe('2027-03-28T23:00:00.000Z');
  });
});
