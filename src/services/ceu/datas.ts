/**
 * Datas por extenso no fuso do local escolhido, do jeito que as telas mostram:
 * "Sábado, 6 de fevereiro de 2027", "sáb, 6 fev", "em 38 dias".
 * Os instantes chegam em UTC (Date) e só viram dia e hora locais aqui.
 */
import { partesNoFuso } from '@/services/astronomia';

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] as const;
export const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] as const;
export const DIAS_DA_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'] as const;
export const DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'] as const;

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Dia da semana (0 = domingo) de uma data do calendário. mes de 1 a 12. */
export function diaDaSemana(ano: number, mes: number, dia: number): number {
  return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
}

/** "Sábado, 6 de fevereiro de 2027" */
export function dataPorExtenso(instante: Date, fuso: string): string {
  const { ano, mes, dia } = partesNoFuso(instante, fuso);
  return `${maiuscula(DIAS_DA_SEMANA[diaDaSemana(ano, mes, dia)])}, ${dia} de ${MESES[mes - 1]} de ${ano}`;
}

/** "sáb, 6 fev" */
export function dataCurta(instante: Date, fuso: string): string {
  const { ano, mes, dia } = partesNoFuso(instante, fuso);
  return `${DIAS_CURTOS[diaDaSemana(ano, mes, dia)]}, ${dia} ${MESES_CURTOS[mes - 1]}`;
}

/** Dias de calendário entre hoje e o instante, contados no fuso do local. */
export function diasAte(instante: Date, agora: Date, fuso: string): number {
  const a = partesNoFuso(agora, fuso);
  const b = partesNoFuso(instante, fuso);
  return Math.round((Date.UTC(b.ano, b.mes - 1, b.dia) - Date.UTC(a.ano, a.mes - 1, a.dia)) / 86_400_000);
}

/** "hoje", "amanhã", "em 38 dias" */
export function contagemRegressiva(instante: Date, agora: Date, fuso: string): string {
  const dias = diasAte(instante, agora, fuso);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  return `em ${dias} dias`;
}

/** "Fevereiro de 2027". mes de 1 a 12. */
export function tituloDoMes(ano: number, mes: number): string {
  return `${maiuscula(MESES[mes - 1])} de ${ano}`;
}

/** Hora do dia no fuso, com fração (13,5 = 13h30). */
export function horaDecimal(instante: Date, fuso: string): number {
  const { hora, minuto } = partesNoFuso(instante, fuso);
  return hora + minuto / 60;
}
