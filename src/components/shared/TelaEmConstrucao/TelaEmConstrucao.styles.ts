import { StyleSheet } from 'react-native';

import { cores, espacos, medidas } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .tela-em-construcao
  'tela-em-construcao': {
    flex: 1,
    gap: espacos.lg,
    paddingHorizontal: medidas.margemLateral,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'tela-em-construcao__descricao': {
    marginBottom: espacos.sm,
  },
});
