import { MaterialIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { textosDaEtiqueta, type EstadoDeVisibilidade } from '@/services/ceu/apresentacao';
import { cores } from '@/theme';

import { estilos } from './EtiquetaDeVisibilidade.styles';

const icones = { visivel: 'visibility', parcial: 'auto-awesome', 'nao-visivel': 'visibility-off' } as const;
const corDoIcone: Record<EstadoDeVisibilidade, string> = { visivel: cores.visivel, parcial: cores.parcial, 'nao-visivel': cores.apoio };

/** Etiqueta "Visível daqui", "Parcial daqui" ou "Não dá para ver daqui": sempre com texto, nunca só cor. */
export function EtiquetaDeVisibilidade({ estado }: { estado: EstadoDeVisibilidade }) {
  return (
    <View style={[estilos['etiqueta'], estilos[`etiqueta--${estado}`]]}>
      <MaterialIcons name={icones[estado]} size={16} color={corDoIcone[estado]} />
      <Text style={[estilos['etiqueta__texto'], estilos[`etiqueta__texto--${estado}`]]}>{textosDaEtiqueta[estado]}</Text>
    </View>
  );
}
