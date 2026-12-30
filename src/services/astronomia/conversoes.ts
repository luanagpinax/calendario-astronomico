import { MakeTime, type AstroTime, type FlexibleDateTime } from 'astronomy-engine';

/** Converte um instante do Astronomy Engine para Date (sempre UTC por dentro). */
export function paraData(instante: AstroTime): Date {
  return instante.date;
}

export function paraInstante(data: FlexibleDateTime): AstroTime {
  return MakeTime(data);
}
