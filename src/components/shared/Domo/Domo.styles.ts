import { StyleSheet } from 'react-native';

import { cores } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .domo
  'domo': {
    overflow: 'hidden',
  },

  // Elementos
  'domo__ceu': {
    ...StyleSheet.absoluteFill,
  },
  'domo__horizonte': {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: cores.linha,
  },
});
