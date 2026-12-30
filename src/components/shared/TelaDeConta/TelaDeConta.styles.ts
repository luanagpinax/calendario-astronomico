import { StyleSheet } from 'react-native';

import { cores, espacos, medidas } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .tela-de-conta
  'tela-de-conta': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'tela-de-conta__painel': {
    paddingHorizontal: medidas.margemLateral,
    paddingTop: espacos['2xl'],
  },
  'tela-de-conta__subtitulo': {
    marginTop: espacos.sm,
  },
  'tela-de-conta__conteudo': {
    gap: espacos.lg,
    marginTop: 22,
  },
});
