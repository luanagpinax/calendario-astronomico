import { StyleSheet } from 'react-native';

import { cores, espacos, medidas } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .botao-voltar
  'botao-voltar': {
    position: 'absolute',
    left: espacos.lg,
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: medidas.botaoIcone / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.veuCeu,
    borderWidth: 1,
    borderColor: cores.linha,
  },

  // Modificadores
  'botao-voltar--pressionado': {
    transform: [{ scale: 0.94 }],
  },
});
