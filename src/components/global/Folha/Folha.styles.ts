import { StyleSheet } from 'react-native';

import { cores, espacos, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .folha (ocupa a tela toda, com o painel no pé)
  'folha': {
    flex: 1,
    justifyContent: 'flex-end',
  },

  // Elementos
  'folha__veu': {
    ...StyleSheet.absoluteFill,
    backgroundColor: cores.veuFolha,
  },
  'folha__painel': {
    gap: 14,
    paddingTop: espacos.md,
    paddingHorizontal: 22,
    borderTopLeftRadius: raios.folha,
    borderTopRightRadius: raios.folha,
    borderTopWidth: 1,
    borderColor: cores.linha,
    backgroundColor: cores.superficieAlta,
  },
  'folha__alca': {
    alignSelf: 'center',
    width: 36,
    height: espacos.xs,
    borderRadius: espacos.xs,
    marginBottom: 6,
    backgroundColor: cores.bordaCampo,
  },
});
