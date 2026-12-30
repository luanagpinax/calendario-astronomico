import { MaterialIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { cores } from '@/theme';

import { Texto } from '../Texto';
import { estilos } from './CaixaDeErro.styles';

export interface CaixaDeErroProps {
  mensagem: string;
}

/** Aviso de erro de um formulário inteiro (DESIGN.md: erro #FFB3C1 sobre #42142A). */
export function CaixaDeErro({ mensagem }: CaixaDeErroProps) {
  return (
    <View style={estilos['caixa-de-erro']} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <MaterialIcons name="error-outline" size={22} color={cores.erro} />
      <Texto papel="apoio" tom="erro" style={estilos['caixa-de-erro__texto']}>
        {mensagem}
      </Texto>
    </View>
  );
}
