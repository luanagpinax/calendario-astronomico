import { StyleSheet } from 'react-native';

import { cores, medidas, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .permitir-avisos (o painel é a Folha do design system)
  'permitir-avisos__icone': {
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: raios.pilula,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.ambarVeu,
  },
});
