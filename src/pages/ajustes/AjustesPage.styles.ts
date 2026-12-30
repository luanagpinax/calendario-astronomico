import { StyleSheet } from 'react-native';

import { cores, espacos, medidas } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .ajustes
  'ajustes': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'ajustes__rolagem': {
    paddingTop: espacos.md,
    paddingHorizontal: medidas.margemLateral,
    paddingBottom: espacos['3xl'],
  },
  'ajustes__lista': {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: cores.linha,
  },
  'ajustes__secao': {
    marginTop: espacos['3xl'],
  },
});
