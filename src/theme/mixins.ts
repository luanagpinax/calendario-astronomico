/**
 * Mixins de estilo: o equivalente ao @mixin / @include do Sass.
 * Cada função devolve um pedaço de estilo para espalhar com "...":
 *
 *   'login__titulo': { ...texto('tela'), color: cores.texto }
 */
import type { TextStyle, ViewStyle } from 'react-native';

import { medidas, raios, tipografia, type PapelDeTexto } from './tokens';

/** Papel tipográfico do DESIGN.md (família, tamanho, altura de linha). */
export function texto(papel: PapelDeTexto): TextStyle {
  const { fontFamily, fontSize, lineHeight, letterSpacing } = tipografia[papel];
  const ehLeitura = papel === 'leitura' || papel === 'leituraPequena';
  return {
    fontFamily,
    fontSize,
    lineHeight,
    ...(letterSpacing !== undefined && { letterSpacing }),
    // Leituras (horários, datas) com algarismos de largura fixa, como letreiro.
    ...(ehLeitura && { fontVariant: ['tabular-nums'] }),
  };
}

/** Forma de pílula com altura fixa (botões e etiquetas). */
export function pilula(altura: number): ViewStyle {
  return { minHeight: altura, borderRadius: raios.pilula };
}

/** Garante a área mínima de toque de 48 dp do Material 3. */
export function areaDeToque(): ViewStyle {
  return { minHeight: medidas.areaDeToque, minWidth: medidas.areaDeToque };
}

/** Centraliza o conteúdo nos dois eixos, em linha. */
export function centroEmLinha(): ViewStyle {
  return { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' };
}

/** Sombra do cartão da sessão: 0 30px 60px -30px rgba(0,0,0,.9). */
export function sombraCartao(): ViewStyle {
  return {
    boxShadow: [{ offsetX: 0, offsetY: 30, blurRadius: 60, spreadDistance: -30, color: 'rgba(0, 0, 0, 0.9)' }],
  };
}
