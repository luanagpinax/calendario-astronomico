/**
 * Datas e horários no fuso do local escolhido. Tudo é guardado em UTC
 * (objetos Date) e só vira hora local na hora de exibir ou agrupar por dia.
 */

export interface PartesDaData {
  ano: number;
  mes: number;
  dia: number;
  hora: number;
  minuto: number;
  segundo: number;
}

const formatadores = new Map<string, Intl.DateTimeFormat>();

function formatadorDo(fuso: string): Intl.DateTimeFormat {
  let formatador = formatadores.get(fuso);
  if (!formatador) {
    formatador = new Intl.DateTimeFormat('en-US', {
      timeZone: fuso,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatadores.set(fuso, formatador);
  }
  return formatador;
}

/** Ano, mês, dia, hora... do instante no relógio do fuso. */
export function partesNoFuso(instante: Date, fuso: string): PartesDaData {
  const partes: Record<string, string> = {};
  for (const parte of formatadorDo(fuso).formatToParts(instante)) partes[parte.type] = parte.value;
  return {
    ano: Number(partes.year),
    mes: Number(partes.month),
    dia: Number(partes.day),
    // Alguns motores escrevem meia-noite como "24".
    hora: Number(partes.hour) % 24,
    minuto: Number(partes.minute),
    segundo: Number(partes.second),
  };
}

/** Quantos minutos o relógio do fuso está à frente do UTC nesse instante (Brasília: −180). */
export function deslocamentoEmMinutos(instante: Date, fuso: string): number {
  const p = partesNoFuso(instante, fuso);
  const comoSeFosseUtc = Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo);
  const semMilissegundos = Math.floor(instante.getTime() / 1000) * 1000;
  return Math.round((comoSeFosseUtc - semMilissegundos) / 60_000);
}

/** O instante UTC em que começa o dia (00:00) no fuso. mes de 1 a 12. */
export function inicioDoDiaNoFuso(ano: number, mes: number, dia: number, fuso: string): Date {
  const meiaNoiteUtc = Date.UTC(ano, mes - 1, dia);
  // Duas voltas acertam também os dias em que o fuso muda (horário de verão).
  let instante = meiaNoiteUtc - deslocamentoEmMinutos(new Date(meiaNoiteUtc), fuso) * 60_000;
  instante = meiaNoiteUtc - deslocamentoEmMinutos(new Date(instante), fuso) * 60_000;
  return new Date(instante);
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** "21:13" */
export function formatarHorario(instante: Date, fuso: string): string {
  const p = partesNoFuso(instante, fuso);
  return `${doisDigitos(p.hora)}:${doisDigitos(p.minuto)}`;
}

/** "20/02/2027" */
export function formatarData(instante: Date, fuso: string): string {
  const p = partesNoFuso(instante, fuso);
  return `${doisDigitos(p.dia)}/${doisDigitos(p.mes)}/${p.ano}`;
}

/** "2027-02-20": chave para agrupar eventos por dia no calendário. */
export function chaveDoDia(instante: Date, fuso: string): string {
  const p = partesNoFuso(instante, fuso);
  return `${p.ano}-${doisDigitos(p.mes)}-${doisDigitos(p.dia)}`;
}
