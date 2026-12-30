import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Texto } from '@/components/global';

import { estilos } from './TelaEmConstrucao.styles';

export interface TelaEmConstrucaoProps {
  titulo: string;
  descricao: string;
  children?: React.ReactNode;
}

/** Tela provisória da base do app. Cada uma será trocada pela tela de verdade. */
export function TelaEmConstrucao({ titulo, descricao, children }: TelaEmConstrucaoProps) {
  const margens = useSafeAreaInsets();

  return (
    <View style={[estilos['tela-em-construcao'], { paddingTop: margens.top + 24 }]}>
      <Texto papel="tela" accessibilityRole="header">
        {titulo}
      </Texto>
      <Texto style={estilos['tela-em-construcao__descricao']}>{descricao}</Texto>
      {children}
    </View>
  );
}
