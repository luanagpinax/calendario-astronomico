import { Text, type TextProps } from 'react-native';

import type { PapelDeTexto } from '@/theme';

import { estilos } from './Texto.styles';

type Tom = 'texto' | 'apoio' | 'ambar' | 'erro';

export interface TextoProps extends TextProps {
  /** Papel tipográfico do DESIGN.md. Padrão: corpo. */
  papel?: PapelDeTexto;
  /** Cor do texto. Padrão: texto (títulos) ou apoio (corpo e apoio). */
  tom?: Tom;
}

const tomPadrao: Partial<Record<PapelDeTexto, Tom>> = { corpo: 'apoio', apoio: 'apoio' };

/** Texto do design system. Usa os papéis tipográficos em vez de tamanhos soltos. */
export function Texto({ papel = 'corpo', tom, style, ...props }: TextoProps) {
  const cor = tom ?? tomPadrao[papel] ?? 'texto';
  return <Text style={[estilos[`texto--${papel}`], estilos[`texto--tom-${cor}`], style]} {...props} />;
}
