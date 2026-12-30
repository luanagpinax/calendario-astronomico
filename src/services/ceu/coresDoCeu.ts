/**
 * Cor do céu do Domo pela altura do Sol (DESIGN.md, "A regra do céu de verdade"):
 * noite violeta, crepúsculo com brilho âmbar no horizonte e dia lavanda.
 * Os valores de partida e chegada são os do protótipo Planetário.
 */
type Rgb = readonly [number, number, number];

const ZENITE_NOITE: Rgb = [11, 10, 36];
const ZENITE_DIA: Rgb = [78, 66, 190];
const HORIZONTE_NOITE: Rgb = [43, 30, 107];
const HORIZONTE_DIA: Rgb = [176, 160, 255];
const BRILHO_DO_CREPUSCULO: Rgb = [255, 168, 96];

function suave(a: number, b: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function misturar(c1: Rgb, c2: Rgb, t: number): Rgb {
  return [0, 1, 2].map((i) => Math.round(c1[i] + (c2[i] - c1[i]) * t)) as unknown as Rgb;
}

function hex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export interface CoresDoCeu {
  zenite: string;
  meio: string;
  horizonte: string;
  /** De 0 (noite) a 1 (dia pleno). As estrelas somem conforme cresce. */
  claridade: number;
}

/**
 * @param alturaDoSol graus acima do horizonte (negativo à noite)
 * @param escurecimento de 0 a 1: quanto um eclipse do Sol escurece o céu
 */
export function coresDoCeu(alturaDoSol: number, escurecimento = 0): CoresDoCeu {
  // Dia a partir de 6° acima do horizonte; noite abaixo de −8° (fim do crepúsculo).
  const claridade = suave(-8, 6, alturaDoSol) * (1 - escurecimento * 0.45);
  const crepusculo = Math.exp(-Math.pow((alturaDoSol + 2) / 5, 2));
  const zenite = misturar(ZENITE_NOITE, ZENITE_DIA, claridade);
  const horizonte = misturar(misturar(HORIZONTE_NOITE, HORIZONTE_DIA, claridade), BRILHO_DO_CREPUSCULO, crepusculo * 0.55);
  return { zenite: hex(zenite), meio: hex(misturar(zenite, horizonte, 0.45)), horizonte: hex(horizonte), claridade };
}
