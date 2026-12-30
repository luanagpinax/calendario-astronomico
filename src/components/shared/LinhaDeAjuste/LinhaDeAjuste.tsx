/**
 * Linha das listas de ajustes (protótipo: .ajuste). Ícone violeta, título,
 * detalhe opcional embaixo e seta quando leva a outra tela.
 * Com onPress vira botão; sem, é só informação.
 */
import { MaterialIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Texto } from '@/components/global';
import { cores } from '@/theme';

import type { NomeDoIcone } from '../IconeDaAba';
import { estilos } from './LinhaDeAjuste.styles';

export interface LinhaDeAjusteProps {
  /** Ícone do Material ou um desenho próprio (como o G do Google). */
  icone: NomeDoIcone | ReactNode;
  titulo: string;
  detalhe?: string;
  onPress?: () => void;
  /** Mostra a seta: o toque abre outra tela. */
  seta?: boolean;
  /** Ação que apaga algo (Excluir conta): título e ícone na cor de erro. */
  perigo?: boolean;
  /** Dica para o leitor de tela, como "Abre a escolha do local". */
  dica?: string;
}

export function LinhaDeAjuste({ icone, titulo, detalhe, onPress, seta = false, perigo = false, dica }: LinhaDeAjusteProps) {
  const corDoIcone = perigo ? cores.erro : cores.violeta;
  const conteudo = (
    <>
      <View style={estilos['linha-de-ajuste__icone']}>
        {typeof icone === 'string' ? <MaterialIcons name={icone as NomeDoIcone} size={24} color={corDoIcone} /> : icone}
      </View>
      <View style={estilos['linha-de-ajuste__textos']}>
        <Texto papel="corpo" tom={perigo ? 'erro' : 'texto'} style={estilos['linha-de-ajuste__titulo']}>
          {titulo}
        </Texto>
        {!!detalhe && <Texto papel="apoio">{detalhe}</Texto>}
      </View>
      {seta && <MaterialIcons name="chevron-right" size={20} color={cores.apoio} />}
    </>
  );

  if (!onPress) {
    return (
      <View style={estilos['linha-de-ajuste']} accessible accessibilityLabel={detalhe ? `${titulo}: ${detalhe}` : titulo}>
        {conteudo}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detalhe ? `${titulo}: ${detalhe}` : titulo}
      accessibilityHint={dica}
      onPress={onPress}
      android_ripple={{ color: cores.linha }}
      style={({ pressed }) => [estilos['linha-de-ajuste'], pressed && estilos['linha-de-ajuste--pressionada']]}
    >
      {conteudo}
    </Pressable>
  );
}
