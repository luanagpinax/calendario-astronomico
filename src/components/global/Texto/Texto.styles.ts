import { StyleSheet } from 'react-native';

import { cores, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Modificadores de papel: .texto--tela, .texto--corpo...
  'texto--boasVindas': texto('boasVindas'),
  'texto--tela': texto('tela'),
  'texto--secao': texto('secao'),
  'texto--leitura': texto('leitura'),
  'texto--leituraPequena': texto('leituraPequena'),
  'texto--corpo': texto('corpo'),
  'texto--apoio': texto('apoio'),
  'texto--rotulo': texto('rotulo'),

  // Modificadores de tom: .texto--tom-apoio...
  'texto--tom-texto': { color: cores.texto },
  'texto--tom-apoio': { color: cores.apoio },
  'texto--tom-ambar': { color: cores.ambar },
  'texto--tom-erro': { color: cores.erro },
});
