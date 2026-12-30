import { StyleSheet } from 'react-native';

import { cores, espacos, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .caixa-de-erro
  'caixa-de-erro': {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.md,
    padding: espacos.lg,
    borderRadius: raios.campo,
    backgroundColor: cores.erroFundo,
  },

  // Elementos
  'caixa-de-erro__texto': {
    flex: 1,
  },
});
