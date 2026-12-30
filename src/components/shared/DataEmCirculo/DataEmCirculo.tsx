import { Text, View } from 'react-native';

import { estilos } from './DataEmCirculo.styles';

/** Dia e mês num círculo de 58 dp, em letreiro (Michroma). Decorativo: a linha ao lado lê a data por extenso. */
export function DataEmCirculo({ dia, mes }: { dia: number; mes: string }) {
  return (
    <View style={estilos['data-em-circulo']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={estilos['data-em-circulo__dia']}>{String(dia).padStart(2, '0')}</Text>
      <Text style={estilos['data-em-circulo__mes']}>{mes}</Text>
    </View>
  );
}
