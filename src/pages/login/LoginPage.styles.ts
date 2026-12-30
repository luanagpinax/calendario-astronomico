import { StyleSheet } from 'react-native';

import { espacos } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .login (o molde vem de TelaDeConta)

  // Elementos
  'login__esqueci': {
    // Encosta o botão de texto na margem do campo, como no protótipo.
    marginLeft: -espacos.md,
    marginTop: -espacos.sm,
  },
  'login__criar-conta': {
    alignItems: 'center',
  },
});
