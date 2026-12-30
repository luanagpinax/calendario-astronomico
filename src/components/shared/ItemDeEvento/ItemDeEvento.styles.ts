import { StyleSheet } from 'react-native';

import { cores, espacos, fontes, medidas, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .item-de-evento (linha de 76 dp, DESIGN.md Layout)
  'item-de-evento': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: medidas.linhaDaLista,
    paddingVertical: 10,
    paddingRight: espacos.sm,
    borderBottomWidth: 1,
    borderBottomColor: cores.linha,
  },

  // Elementos
  'item-de-evento__meta': {
    flex: 1,
    gap: espacos.xs,
  },
  'item-de-evento__titulo': {
    ...texto('corpo'),
    fontFamily: fontes.textoSemiBold,
    lineHeight: 22,
    color: cores.texto,
  },
  'item-de-evento__linha': {
    ...texto('apoio'),
    color: cores.apoio,
  },

  // Modificadores
  'item-de-evento--pressionado': {
    backgroundColor: cores.superficie,
  },
});
