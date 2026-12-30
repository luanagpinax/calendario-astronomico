/**
 * Fusos horários: o nome que aparece na tela e a conta da diferença para o UTC.
 *
 * Em linguagem simples: os horários dos eventos ficam guardados em UTC (a hora
 * "universal") e, na hora de mostrar, viram a hora do local escolhido. Quem faz
 * essa conversão é o próprio sistema (Intl), que conhece as regras de cada fuso,
 * inclusive horário de verão em outros países.
 */

/** Nome em português do lugar que dá nome a cada fuso do Brasil. */
const nomesDosFusos: Record<string, string> = {
  'America/Sao_Paulo': 'Brasília',
  'America/Noronha': 'Fernando de Noronha',
  'America/Manaus': 'Manaus',
  'America/Cuiaba': 'Cuiabá',
  'America/Campo_Grande': 'Campo Grande',
  'America/Porto_Velho': 'Porto Velho',
  'America/Boa_Vista': 'Boa Vista',
  'America/Rio_Branco': 'Rio Branco',
  'America/Eirunepe': 'Eirunepé',
};

/** Fuso configurado no aparelho, como "America/Sao_Paulo". */
export function fusoDoAparelho(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/** O sistema conhece este fuso? */
export function fusoValido(fuso: string): boolean {
  try {
    new Intl.DateTimeFormat('pt-BR', { timeZone: fuso });
    return true;
  } catch {
    return false;
  }
}

/** Quantos minutos o fuso está adiantado (+) ou atrasado (−) em relação ao UTC, na data dada. */
export function deslocamentoEmMinutos(fuso: string, data: Date = new Date()): number {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: fuso,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(data);
  const valor = (tipo: Intl.DateTimeFormatPartTypes) => Number(partes.find((p) => p.type === tipo)?.value);
  const comoUtc = Date.UTC(valor('year'), valor('month') - 1, valor('day'), valor('hour'), valor('minute'));
  const semSegundos = Math.floor(data.getTime() / 60000) * 60000;
  return Math.round((comoUtc - semSegundos) / 60000);
}

/** "UTC−3", "UTC+5:30", "UTC". Usa o sinal de menos tipográfico, como no protótipo. */
export function rotuloDoDeslocamento(minutos: number): string {
  if (minutos === 0) return 'UTC';
  const sinal = minutos > 0 ? '+' : '−';
  const total = Math.abs(minutos);
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return `UTC${sinal}${horas}${resto ? `:${String(resto).padStart(2, '0')}` : ''}`;
}

/** Nome curto do fuso: "Brasília", "Cuiabá", "Lisbon" → "Lisbon". */
export function nomeDoFuso(fuso: string): string {
  return nomesDosFusos[fuso] ?? fuso.split('/').pop()!.replace(/_/g, ' ');
}

/** "Brasília (UTC−3)": como o fuso aparece na tela. */
export function rotuloDoFuso(fuso: string, data: Date = new Date()): string {
  return `${nomeDoFuso(fuso)} (${rotuloDoDeslocamento(deslocamentoEmMinutos(fuso, data))})`;
}

/**
 * Formata um instante (guardado em UTC) na hora do local escolhido.
 * Ex.: formatarNoFuso(data, 'America/Sao_Paulo', { hour: '2-digit', minute: '2-digit' }) → "12:59".
 */
export function formatarNoFuso(data: Date, fuso: string, opcoes: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('pt-BR', { ...opcoes, timeZone: fuso }).format(data);
}
