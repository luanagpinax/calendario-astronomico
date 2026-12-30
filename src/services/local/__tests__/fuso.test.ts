import { deslocamentoEmMinutos, formatarNoFuso, fusoValido, rotuloDoDeslocamento, rotuloDoFuso } from '../fuso';

const eclipseDe2027 = new Date('2027-02-06T16:00:48Z');

describe('deslocamentoEmMinutos', () => {
  it('Brasília está 3 horas atrás do UTC', () => {
    expect(deslocamentoEmMinutos('America/Sao_Paulo', eclipseDe2027)).toBe(-180);
  });

  it('Rio Branco está 5 horas atrás do UTC', () => {
    expect(deslocamentoEmMinutos('America/Rio_Branco', eclipseDe2027)).toBe(-300);
  });

  it('segue o horário de verão de outros países', () => {
    expect(deslocamentoEmMinutos('Europe/Lisbon', new Date('2027-01-15T12:00:00Z'))).toBe(0);
    expect(deslocamentoEmMinutos('Europe/Lisbon', new Date('2027-07-15T12:00:00Z'))).toBe(60);
  });

  it('lida com meia hora', () => {
    expect(deslocamentoEmMinutos('Asia/Kolkata', eclipseDe2027)).toBe(330);
  });
});

describe('rótulos', () => {
  it('escreve o deslocamento com o sinal de menos', () => {
    expect(rotuloDoDeslocamento(-180)).toBe('UTC−3');
    expect(rotuloDoDeslocamento(330)).toBe('UTC+5:30');
    expect(rotuloDoDeslocamento(0)).toBe('UTC');
  });

  it('dá nome em português aos fusos do Brasil', () => {
    expect(rotuloDoFuso('America/Sao_Paulo', eclipseDe2027)).toBe('Brasília (UTC−3)');
    expect(rotuloDoFuso('America/Cuiaba', eclipseDe2027)).toBe('Cuiabá (UTC−4)');
    expect(rotuloDoFuso('America/Noronha', eclipseDe2027)).toBe('Fernando de Noronha (UTC−2)');
  });

  it('usa o nome do fuso para outros países', () => {
    expect(rotuloDoFuso('America/New_York', eclipseDe2027)).toBe('New York (UTC−5)');
  });
});

describe('formatarNoFuso', () => {
  it('mostra o máximo do eclipse de 06/02/2027 na hora de Brasília', () => {
    expect(formatarNoFuso(eclipseDe2027, 'America/Sao_Paulo', { hour: '2-digit', minute: '2-digit' })).toBe('13:00');
  });
});

describe('fusoValido', () => {
  it('reconhece fusos que existem e recusa os inventados', () => {
    expect(fusoValido('America/Manaus')).toBe(true);
    expect(fusoValido('America/Atlantida')).toBe(false);
  });
});
