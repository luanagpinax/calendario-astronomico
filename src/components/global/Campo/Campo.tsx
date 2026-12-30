import { useId, useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { cores } from '@/theme';

import { estilos } from './Campo.styles';

export interface CampoProps extends Omit<TextInputProps, 'style'> {
  rotulo: string;
  erro?: string;
  /** Campo de senha com o botão Mostrar / Ocultar. */
  senha?: boolean;
}

/** Campo de texto do design system (DESIGN.md, Campos). */
export function Campo({ rotulo, erro, senha = false, onFocus, onBlur, ...props }: CampoProps) {
  const [focado, setFocado] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const idDoRotulo = useId();

  return (
    <View style={estilos['campo']}>
      <Text nativeID={idDoRotulo} style={estilos['campo__rotulo']}>
        {rotulo}
      </Text>
      <View style={[estilos['campo__caixa'], focado && estilos['campo__caixa--focada'], !!erro && estilos['campo__caixa--com-erro']]}>
        <TextInput
          accessibilityLabelledBy={idDoRotulo}
          accessibilityLabel={rotulo}
          placeholderTextColor={cores.apoio}
          cursorColor={cores.ambar}
          selectionColor={cores.violeta}
          secureTextEntry={senha && !mostrarSenha}
          style={estilos['campo__entrada']}
          onFocus={(e) => {
            setFocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocado(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {senha && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
            onPress={() => setMostrarSenha((v) => !v)}
            style={estilos['campo__mostrar']}
          >
            <Text style={estilos['campo__mostrar-rotulo']}>{mostrarSenha ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        )}
      </View>
      {!!erro && (
        <Text accessibilityLiveRegion="polite" style={estilos['campo__mensagem']}>
          {erro}
        </Text>
      )}
    </View>
  );
}
