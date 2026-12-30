import { StyleSheet } from 'react-native';

import { cores, espacos, medidas, pilula, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .etiqueta (DESIGN.md, etiqueta-visivel / etiqueta-parcial)
  'etiqueta': {
    ...pilula(medidas.etiqueta),
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingLeft: espacos.sm,
    paddingRight: espacos.md,
  },
  'etiqueta__texto': {
    ...texto('rotulo'),
  },

  // Modificadores
  'etiqueta--visivel': { backgroundColor: cores.visivelFundo },
  'etiqueta--parcial': { backgroundColor: cores.parcialFundo },
  'etiqueta--nao-visivel': { borderWidth: 1, borderColor: cores.linha },
  'etiqueta__texto--visivel': { color: cores.visivel },
  'etiqueta__texto--parcial': { color: cores.parcial },
  'etiqueta__texto--nao-visivel': { color: cores.apoio },
});
