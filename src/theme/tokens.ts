/**
 * Tokens do design system "Planetário".
 * Fonte da verdade: DESIGN.md (frontmatter). Mudou lá, muda aqui.
 * Equivalem às variáveis do Sass ($cor-ambar, $espaco-lg...).
 */

export const cores = {
  plateia: '#07061A',
  zenite: '#0B0A24',
  domo: '#1A1450',
  horizonte: '#2B1E6B',
  superficie: '#12102F',
  superficieAlta: '#1C1846',
  linha: '#36307A',
  bordaCampo: '#8079C4',
  texto: '#F2EFFF',
  apoio: '#BBB5E6',
  violeta: '#8E6BFF',
  violetaFundo: '#2E2378',
  ambar: '#FFB85C',
  ambarEscuro: '#1C1000',
  visivel: '#A6F0D2',
  visivelFundo: '#0F2C2A',
  parcial: '#FFD6A6',
  parcialFundo: '#34240F',
  erro: '#FFB3C1',
  erroFundo: '#42142A',
  perigo: '#C42A3F',
  branco: '#FFFFFF',
  // Transparências (valores do protótipo Planetário)
  /** Fundo do botão "Aviso ligado": âmbar a 10%. */
  ambarVeu: 'rgba(255, 184, 92, 0.1)',
  /** Anel de foco dos campos: violeta a 22%. */
  violetaHalo: 'rgba(142, 107, 255, 0.22)',
  /** Fundo dos botões redondos sobre o céu: zênite a 55%. */
  veuCeu: 'rgba(11, 10, 36, 0.55)',
  /** Plateia transparente: início do degradê que apoia o texto da abertura sobre o domo. */
  plateiaTransparente: 'rgba(7, 6, 26, 0)',
  /** Véu atrás das folhas (Sair, Excluir conta): plateia a 66%, como no protótipo. */
  veuFolha: 'rgba(3, 2, 12, 0.66)',
  /** Sombra do cartão da sessão. */
  sombra: 'rgba(0, 0, 0, 0.9)',
  /** Véu do Detalhe que "baixa as luzes da sala" (DESIGN.md, Elevation & Depth). */
  veuDoDetalhe: 'rgba(4, 3, 14, 0.38)',
  // Corpos desenhados no Domo (valores do protótipo Planetário)
  /** Parte clara da Lua. */
  luaClara: '#EDE8FF',
  /** Disco escuro da Lua sobre o céu. */
  luaEscura: 'rgba(20, 16, 60, 0.9)',
  /** Disco do Sol. */
  sol: '#FFE9BF',
  /** Halo do Sol e da Lua. */
  haloDoSol: 'rgba(255, 214, 150, 0.55)',
  haloDaLua: 'rgba(225, 215, 255, 0.4)',
  /** Estrelas: brancas e lavanda. */
  estrela: '#FFFFFF',
  estrelaLavanda: '#C9BCFF',
  /** Arco tracejado do evento no céu. */
  arcoDoEvento: 'rgba(242, 239, 255, 0.35)',
  // Botão oficial do Google, tema escuro (diretrizes de marca do Google)
  googleFundo: '#131314',
  googleTexto: '#E3E3E3',
  googleBorda: '#8E918F',
} as const;

export const espacos = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
} as const;

export const raios = {
  campo: 16,
  cartao: 24,
  folha: 30,
  pilula: 999,
} as const;

/** Alturas fixas citadas no DESIGN.md. */
export const medidas = {
  botao: 56,
  campo: 56,
  etiqueta: 28,
  botaoIcone: 48,
  /** Área mínima de toque do Material 3 (48 dp). */
  areaDeToque: 48,
  margemLateral: 20,
  /** Faixa de céu no topo das abas Calendário, Avisos e Ajustes (DESIGN.md, Layout). */
  faixaDoDomo: 124,
  /** Altura da barra de abas no celular (Material 3: 80 dp). */
  barraDeAbas: 80,
  /** Largura do trilho de abas em tablets (Material 3: 80 dp). */
  trilhoDeAbas: 80,
  /** Linha da lista de ajustes. */
  linhaDeAjuste: 64,
  /** Círculo da data nas listas de eventos (DESIGN.md, Layout). */
  circuloDaData: 58,
  /** Linha de lista de eventos (DESIGN.md, Layout). */
  linhaDaLista: 76,
} as const;

/** Nomes das fontes carregadas em hooks/useFontesDoApp.ts. */
export const fontes = {
  tituloBold: 'RedHatDisplay_700Bold',
  textoRegular: 'RedHatText_400Regular',
  textoSemiBold: 'RedHatText_600SemiBold',
  leitura: 'Michroma_400Regular',
} as const;

export type PapelDeTexto =
  | 'boasVindas'
  | 'tela'
  | 'secao'
  | 'leitura'
  | 'leituraPequena'
  | 'corpo'
  | 'apoio'
  | 'rotulo';

/**
 * Escala tipográfica do DESIGN.md. Tamanhos em dp: o React Native
 * aplica o ajuste de fonte do sistema por cima (equivalente a sp).
 * letterSpacing convertido de em para dp (-0.02em em 30 = -0.6).
 */
export const tipografia: Record<
  PapelDeTexto,
  { fontFamily: string; fontSize: number; lineHeight: number; letterSpacing?: number }
> = {
  boasVindas: { fontFamily: fontes.tituloBold, fontSize: 36, lineHeight: 40, letterSpacing: -0.72 },
  tela: { fontFamily: fontes.tituloBold, fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  secao: { fontFamily: fontes.tituloBold, fontSize: 20, lineHeight: 26 },
  leitura: { fontFamily: fontes.leitura, fontSize: 26, lineHeight: 32 },
  leituraPequena: { fontFamily: fontes.leitura, fontSize: 11, lineHeight: 16 },
  corpo: { fontFamily: fontes.textoRegular, fontSize: 16, lineHeight: 24 },
  apoio: { fontFamily: fontes.textoRegular, fontSize: 14, lineHeight: 20 },
  rotulo: { fontFamily: fontes.textoSemiBold, fontSize: 13, lineHeight: 18 },
};

/** Proporção da altura da tela ocupada pelo domo em cada contexto (DESIGN.md, Layout). */
export const alturaDoDomo = {
  abertura: 0.72,
  inicio: 0.5,
  detalhe: 0.44,
  conta: 0.3,
} as const;
