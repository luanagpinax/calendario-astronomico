/**
 * Chuvas de meteoros de 2027.
 *
 * Fonte: International Meteor Organization (IMO), "Meteor Shower Calendar
 * 2027", ed. Jürgen Rendtel, julho de 2026 (https://imo.net/files/meteor-shower/cal2027.pdf).
 * Conferida com o calendário 2027 da American Meteor Society
 * (https://www.amsmeteors.org/calendar/?y=2027). Onde as duas discordam,
 * vale a IMO e a diferença fica em "observacao".
 * Copiada de eventos-2027.md (pesquisa de 28/12/2026).
 *
 * Esta tabela precisa ser refeita todo ano com o calendário novo da IMO.
 */

export interface ChuvaDeMeteoros {
  id: string;
  nome: string;
  /** As dez principais do ano. As outras são fracas e podem ficar escondidas por padrão. */
  principal: boolean;
  /** Período de atividade, em UTC. */
  atividadeInicioUtc: string;
  atividadeFimUtc: string;
  /**
   * Pico em UTC. Quando a fonte dá só o dia, fica às 12:00 UTC desse dia,
   * e o melhor horário é procurado na noite que termina nessa manhã nas Américas.
   */
  picoUtc: string;
  picoSoComData: boolean;
  /** Taxa horária zenital: meteoros por hora com céu perfeito e radiante a pino. Null quando a IMO diz "variável". */
  zhr: number | null;
  /** Radiante, o ponto do céu de onde os meteoros parecem sair (J2000). */
  radianteAscensaoRetaGraus: number;
  radianteDeclinacaoGraus: number;
  observacao?: string;
}

const chuva = (
  id: string,
  nome: string,
  principal: boolean,
  atividade: [string, string],
  pico: string,
  zhr: number | null,
  radiante: [number, number],
  observacao?: string,
): ChuvaDeMeteoros => {
  const picoSoComData = pico.length === 10;
  return {
    id,
    nome,
    principal,
    atividadeInicioUtc: `${atividade[0]}T00:00:00Z`,
    atividadeFimUtc: `${atividade[1]}T23:59:59Z`,
    picoUtc: picoSoComData ? `${pico}T12:00:00Z` : pico,
    picoSoComData,
    zhr,
    radianteAscensaoRetaGraus: radiante[0],
    radianteDeclinacaoGraus: radiante[1],
    ...(observacao ? { observacao } : {}),
  };
};

export const ANO_DA_TABELA = 2027;

export const chuvasDeMeteoros2027: readonly ChuvaDeMeteoros[] = [
  // Principais
  chuva('quadrantidas', 'Quadrântidas', true, ['2026-12-28', '2027-01-12'], '2027-01-04T03:25:00Z', 80, [230, 49]),
  chuva('liridas', 'Líridas', true, ['2027-04-14', '2027-04-30'], '2027-04-23T01:40:00Z', 18, [271, 34], 'A AMS dá o pico na noite de 21 para 22/04.'),
  chuva('eta-aquaridas', 'η-Aquáridas', true, ['2027-04-19', '2027-05-28'], '2027-05-06T09:00:00Z', 50, [338, -1], 'A IMO dá o pico por volta das 9h UTC.'),
  chuva('delta-aquaridas-do-sul', 'δ-Aquáridas do Sul', true, ['2027-07-12', '2027-08-23'], '2027-07-31', 25, [340, -16]),
  chuva('alfa-capricornidas', 'α-Capricórnidas', true, ['2027-07-03', '2027-08-15'], '2027-07-31', 5, [307, -10]),
  chuva('perseidas', 'Perseidas', true, ['2027-07-17', '2027-08-24'], '2027-08-13T09:00:00Z', 110, [48, 58], 'A IMO dá o pico entre 8h e 10h UTC.'),
  chuva('orionidas', 'Oriônidas', true, ['2027-10-02', '2027-11-07'], '2027-10-22', 20, [95, 16]),
  chuva('leonidas', 'Leônidas', true, ['2027-11-06', '2027-11-30'], '2027-11-18T06:00:00Z', 15, [152, 22], 'Possível reforço em 17/11 às 22h UTC (ZHR 40 a 50). A AMS dá a noite de 16 para 17/11.'),
  chuva('geminidas', 'Gemínidas', true, ['2027-12-04', '2027-12-20'], '2027-12-14T20:00:00Z', 150, [112, 33], 'A AMS termina a atividade em 17/12.'),
  chuva('ursidas', 'Úrsidas', true, ['2027-12-17', '2027-12-26'], '2027-12-23T04:00:00Z', 10, [217, 76]),

  // Secundárias
  chuva('gama-ursae-minoridas', 'γ-Ursae Minóridas', false, ['2027-01-10', '2027-01-22'], '2027-01-18', 3, [228, 67]),
  chuva('alfa-centauridas', 'α-Centáuridas', false, ['2027-01-31', '2027-02-20'], '2027-02-08', 6, [211, -58]),
  chuva('pi-pupidas', 'π-Púpidas', false, ['2027-04-15', '2027-04-28'], '2027-04-24', null, [110, -45]),
  chuva('eta-liridas', 'η-Líridas', false, ['2027-05-05', '2027-05-14'], '2027-05-11', 3, [291, 43]),
  chuva('bootidas-de-junho', 'Bootidas de Junho', false, ['2027-06-22', '2027-07-02'], '2027-06-22', null, [221, 48]),
  chuva('pegasidas-de-julho', 'Pegásidas de Julho', false, ['2027-07-01', '2027-07-20'], '2027-07-10', 3, [347, 11]),
  chuva('gama-draconidas-de-julho', 'γ-Dracônidas de Julho', false, ['2027-07-25', '2027-07-31'], '2027-07-28T21:00:00Z', 5, [280, 51]),
  chuva('eta-eridanidas', 'η-Erídanidas', false, ['2027-07-31', '2027-08-19'], '2027-08-08', 3, [41, -11]),
  chuva('kappa-cygnidas', 'κ-Cygnídas', false, ['2027-08-03', '2027-08-28'], '2027-08-17', 3, [286, 59]),
  chuva('aurigidas', 'Aurígidas', false, ['2027-08-28', '2027-09-05'], '2027-09-01T15:30:00Z', 6, [91, 39]),
  chuva('epsilon-perseidas-de-setembro', 'ε-Perseidas de Setembro', false, ['2027-09-05', '2027-09-21'], '2027-09-10T00:00:00Z', 8, [48, 40]),
  chuva('draconidas', 'Dracônidas', false, ['2027-10-06', '2027-10-10'], '2027-10-09T07:00:00Z', 5, [263, 56]),
  chuva('tauridas-do-sul', 'Táuridas do Sul', false, ['2027-09-20', '2027-11-20'], '2027-11-06', 7, [52, 15], 'A AMS dá 04 e 05/11 para os bólidos.'),
  chuva('tauridas-do-norte', 'Táuridas do Norte', false, ['2027-10-20', '2027-12-10'], '2027-11-13', 5, [58, 22]),
  chuva('alfa-monocerotidas', 'α-Monocerótidas', false, ['2027-11-15', '2027-11-25'], '2027-11-22', null, [117, 1]),
  chuva('orionidas-de-novembro', 'Oriônidas de Novembro', false, ['2027-11-14', '2027-12-06'], '2027-11-28', 3, [91, 16]),
  chuva('fenicidas', 'Fenícidas', false, ['2027-11-20', '2027-12-05'], '2027-12-02', null, [8, -27]),
  chuva('puppid-velidas', 'Puppid-Vélidas', false, ['2027-12-01', '2027-12-15'], '2027-12-07', 10, [123, -45], 'A IMO dá o pico por volta de 07/12.'),
  chuva('sigma-hidridas', 'σ-Hídridas', false, ['2027-12-03', '2027-12-20'], '2027-12-09', 7, [125, 2]),
];
