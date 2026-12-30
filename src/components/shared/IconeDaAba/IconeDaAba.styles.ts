import { StyleSheet } from 'react-native';

import { cores, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .icone-da-aba (indicador de 64 x 32 do DESIGN.md, aba-ativa)
  'icone-da-aba': {
    width: 64,
    height: 32,
    borderRadius: raios.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modificadores
  'icone-da-aba--ativo': {
    backgroundColor: cores.violetaFundo,
  },
});
