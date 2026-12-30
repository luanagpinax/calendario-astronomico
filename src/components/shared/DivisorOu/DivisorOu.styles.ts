import { StyleSheet } from 'react-native';

import { cores, espacos } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .divisor-ou
  'divisor-ou': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    marginVertical: espacos.xs,
  },

  // Elementos
  'divisor-ou__linha': {
    flex: 1,
    height: 1,
    backgroundColor: cores.linha,
  },
});
