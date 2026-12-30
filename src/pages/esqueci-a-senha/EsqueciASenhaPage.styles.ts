import { StyleSheet } from 'react-native';

import { cores, espacos } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .esqueci-a-senha (a folha; cantos e alça vêm das opções da rota)
  'esqueci-a-senha': {
    gap: 14,
    paddingTop: espacos['2xl'],
    paddingHorizontal: 22,
    backgroundColor: cores.superficieAlta,
  },
});
