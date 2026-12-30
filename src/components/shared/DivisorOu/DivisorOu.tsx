import { View } from 'react-native';

import { Texto } from '@/components/global';

import { estilos } from './DivisorOu.styles';

/** Linha com "ou" no meio, entre o botão do Google e o formulário de e-mail. */
export function DivisorOu() {
  return (
    <View style={estilos['divisor-ou']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={estilos['divisor-ou__linha']} />
      <Texto papel="apoio">ou</Texto>
      <View style={estilos['divisor-ou__linha']} />
    </View>
  );
}
