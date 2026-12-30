import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { estilos } from './AvisoRapido.styles';

export interface AvisoRapidoProps {
  /** Frase do aviso. null esconde. */
  texto: string | null;
  aoSumir: () => void;
  /** Distância da borda de baixo (acima da barra de abas ou do botão fixo). */
  distanciaDoFundo?: number;
}

/** Aviso rápido do Material 3 (snackbar): confirma uma ação e some sozinho depois de 4 segundos. */
export function AvisoRapido({ texto, aoSumir, distanciaDoFundo = 16 }: AvisoRapidoProps) {
  useEffect(() => {
    if (!texto) return;
    const relogio = setTimeout(aoSumir, 4000);
    return () => clearTimeout(relogio);
  }, [texto, aoSumir]);

  if (!texto) return null;
  return (
    <View style={[estilos['aviso-rapido'], { bottom: distanciaDoFundo }]} accessibilityLiveRegion="polite" accessibilityRole="alert" pointerEvents="none">
      <Text style={estilos['aviso-rapido__texto']}>{texto}</Text>
    </View>
  );
}
