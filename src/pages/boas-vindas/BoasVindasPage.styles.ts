import { StyleSheet } from 'react-native';

import { cores, espacos } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .boas-vindas
  'boas-vindas': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'boas-vindas__domo': {
    ...StyleSheet.absoluteFill,
  },
  'boas-vindas__rolagem': {
    // O texto fica no pé da tela, sobre o domo; em telas baixas, a página rola.
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  'boas-vindas__texto': {
    gap: espacos.md,
    paddingTop: 60,
    paddingHorizontal: espacos['2xl'],
  },
  'boas-vindas__botoes': {
    gap: espacos.md,
    marginTop: espacos.xl,
    alignItems: 'center',
  },
});
