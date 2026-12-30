import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';

import { alturaDoDomo, cores, medidas } from '@/theme';

import { estilos } from './Domo.styles';

export interface DomoProps {
  /** Contexto da tela, que define a altura do domo (DESIGN.md, Layout). "faixa" é a das abas. */
  contexto: keyof typeof alturaDoDomo | 'faixa';
  /** Conteúdo sobre o céu, como o botão de voltar. */
  children?: ReactNode;
}

/**
 * Versão provisória do Domo: só o degradê do céu à noite.
 * O Domo de verdade (estrelas girando, horizonte, arco do evento)
 * entra numa próxima etapa, com um canvas único que persiste entre telas.
 */
export function Domo({ contexto, children }: DomoProps) {
  const { height } = useWindowDimensions();
  // "faixa": altura fixa de 124 dp nas abas Calendário, Avisos e Ajustes.
  const altura = contexto === 'faixa' ? medidas.faixaDoDomo : height * alturaDoDomo[contexto];

  return (
    <View style={[estilos['domo'], { height: altura }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <LinearGradient
        colors={[cores.zenite, cores.domo, cores.horizonte]}
        locations={[0, 0.6, 1]}
        style={estilos['domo__ceu']}
      />
      <View style={estilos['domo__horizonte']} />
      {children}
    </View>
  );
}
