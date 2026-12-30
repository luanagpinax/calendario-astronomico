import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import type { EstadoDeVisibilidade } from '@/services/ceu/apresentacao';
import { textosDaEtiqueta } from '@/services/ceu/apresentacao';
import { cores } from '@/theme';

import { DataEmCirculo } from '../DataEmCirculo';
import { EtiquetaDeVisibilidade } from '../EtiquetaDeVisibilidade';
import { estilos } from './ItemDeEvento.styles';

export interface ItemDeEventoProps {
  dia: number;
  /** Mês curto: "fev". */
  mes: string;
  titulo: string;
  /** "sáb · Melhor às 20:13" */
  linha: string;
  /** Data por extenso, para o TalkBack: "Sábado, 6 de fevereiro de 2027". */
  dataPorExtenso: string;
  estado: EstadoDeVisibilidade;
  avisoLigado?: boolean;
  onPress: () => void;
}

/** Linha de evento das listas (Início, Calendário): data em círculo, nome, horário e visibilidade. */
export function ItemDeEvento({ dia, mes, titulo, linha, dataPorExtenso, estado, avisoLigado = false, onPress }: ItemDeEventoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${dataPorExtenso}. ${linha}. ${textosDaEtiqueta[estado]}.${avisoLigado ? ' Aviso ligado.' : ''}`}
      accessibilityHint="Abre o evento"
      onPress={onPress}
      style={({ pressed }) => [estilos['item-de-evento'], pressed && estilos['item-de-evento--pressionado']]}
    >
      <DataEmCirculo dia={dia} mes={mes} />
      <View style={estilos['item-de-evento__meta']}>
        <Text style={estilos['item-de-evento__titulo']} numberOfLines={2}>
          {titulo}
        </Text>
        <Text style={estilos['item-de-evento__linha']}>{linha}</Text>
        <EtiquetaDeVisibilidade estado={estado} />
      </View>
      {avisoLigado ? (
        <MaterialIcons name="notifications-active" size={20} color={cores.ambar} />
      ) : (
        <MaterialIcons name="chevron-right" size={20} color={cores.apoio} />
      )}
    </Pressable>
  );
}
