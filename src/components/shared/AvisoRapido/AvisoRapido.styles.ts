import { StyleSheet } from 'react-native';

import { cores, espacos, medidas, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .aviso-rapido (snackbar)
  'aviso-rapido': {
    position: 'absolute',
    left: medidas.margemLateral,
    right: medidas.margemLateral,
    minHeight: medidas.areaDeToque,
    justifyContent: 'center',
    paddingHorizontal: espacos.lg,
    paddingVertical: espacos.md,
    borderRadius: espacos.xs,
    backgroundColor: cores.texto,
  },
  'aviso-rapido__texto': {
    ...texto('apoio'),
    color: cores.plateia,
  },
});
