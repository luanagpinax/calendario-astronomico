import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { cores } from '@/theme';

import { estilos } from './IconeDaAba.styles';

export type NomeDoIcone = ComponentProps<typeof MaterialIcons>['name'];

/** Ícone da barra de abas com o indicador em pílula do Material 3 na aba ativa. */
export function IconeDaAba({ nome, ativo }: { nome: NomeDoIcone; ativo: boolean }) {
  return (
    <View style={[estilos['icone-da-aba'], ativo && estilos['icone-da-aba--ativo']]}>
      <MaterialIcons name={nome} size={24} color={ativo ? cores.branco : cores.apoio} />
    </View>
  );
}
