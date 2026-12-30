import { StyleSheet } from 'react-native';

import { cores, espacos, fontes, medidas } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .linha-de-ajuste
  'linha-de-ajuste': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: medidas.linhaDeAjuste,
    paddingVertical: 10,
    paddingHorizontal: espacos.xs,
    borderBottomWidth: 1,
    borderBottomColor: cores.linha,
  },

  // Elementos
  'linha-de-ajuste__icone': {
    width: 24,
    alignItems: 'center',
  },
  'linha-de-ajuste__textos': {
    flex: 1,
  },
  'linha-de-ajuste__titulo': {
    // Título da linha em semibold, como o .t3 do protótipo.
    fontFamily: fontes.textoSemiBold,
  },

  // Modificadores
  'linha-de-ajuste--pressionada': {
    backgroundColor: cores.superficie,
  },
});
