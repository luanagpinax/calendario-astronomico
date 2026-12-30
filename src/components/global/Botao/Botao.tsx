import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from 'react-native';

import { cores } from '@/theme';

import { LogoGoogle } from '../LogoGoogle';
import { estilos } from './Botao.styles';

export type VarianteDoBotao = 'principal' | 'ligado' | 'contorno' | 'texto' | 'perigo' | 'google';

export interface BotaoProps extends Omit<PressableProps, 'children' | 'style'> {
  rotulo: string;
  /** principal é o âmbar: no máximo um por tela (regra do projetor). */
  variante?: VarianteDoBotao;
  /** Ocupa a largura toda. */
  largo?: boolean;
  carregando?: boolean;
  icone?: ReactNode;
}

const corDoCarregando: Record<VarianteDoBotao, string> = {
  principal: cores.ambarEscuro,
  ligado: cores.ambar,
  contorno: cores.texto,
  texto: cores.texto,
  perigo: cores.branco,
  google: cores.googleTexto,
};

/** Botão do design system (DESIGN.md, Botões). */
export function Botao({
  rotulo,
  variante = 'principal',
  largo = false,
  carregando = false,
  disabled,
  icone,
  ...props
}: BotaoProps) {
  const desativado = disabled || carregando;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desativado, busy: carregando }}
      disabled={desativado}
      style={({ pressed }) => [
        estilos['botao'],
        estilos[`botao--${variante}`],
        largo && estilos['botao--largo'],
        pressed && estilos['botao--pressionado'],
        desativado && estilos['botao--desativado'],
      ]}
      {...props}
    >
      {carregando ? (
        <ActivityIndicator color={corDoCarregando[variante]} />
      ) : (
        <>
          {variante === 'google' ? (
            <View style={estilos['botao__selo-google']}>
              <LogoGoogle />
            </View>
          ) : (
            icone
          )}
          <Text style={[estilos['botao__rotulo'], estilos[`botao__rotulo--${variante}`]]}>{rotulo}</Text>
        </>
      )}
    </Pressable>
  );
}
