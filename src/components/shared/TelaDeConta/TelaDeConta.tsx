import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Texto } from '@/components/global';
import { espacos } from '@/theme';

import { BotaoVoltar } from '../BotaoVoltar';
import { Domo } from '../Domo';
import { estilos } from './TelaDeConta.styles';

export interface TelaDeContaProps {
  titulo: string;
  subtitulo: string;
  /** Mostra o botão de voltar sobre o domo. */
  aoVoltar?: () => void;
  children: ReactNode;
}

/**
 * Molde das telas de conta (Entrar, Criar conta, Senha nova): domo baixo,
 * título, subtítulo e o formulário, com rolagem quando o teclado abre.
 */
export function TelaDeConta({ titulo, subtitulo, aoVoltar, children }: TelaDeContaProps) {
  const margens = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={estilos['tela-de-conta']} behavior="padding">
      <ScrollView
        contentContainerStyle={{ paddingBottom: margens.bottom + espacos['2xl'] }}
        keyboardShouldPersistTaps="handled"
      >
        <Domo contexto="conta">{aoVoltar && <BotaoVoltar onPress={aoVoltar} />}</Domo>

        <View style={estilos['tela-de-conta__painel']}>
          <Texto papel="tela" accessibilityRole="header">
            {titulo}
          </Texto>
          <Texto style={estilos['tela-de-conta__subtitulo']}>{subtitulo}</Texto>
          <View style={estilos['tela-de-conta__conteudo']}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
