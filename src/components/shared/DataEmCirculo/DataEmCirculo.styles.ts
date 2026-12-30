import { StyleSheet } from 'react-native';

import { cores, fontes, medidas } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .data-em-circulo
  'data-em-circulo': {
    width: medidas.circuloDaData,
    height: medidas.circuloDaData,
    borderRadius: medidas.circuloDaData / 2,
    borderWidth: 1,
    borderColor: cores.linha,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  'data-em-circulo__dia': {
    fontFamily: fontes.leitura,
    fontSize: 17,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
    color: cores.texto,
  },
  'data-em-circulo__mes': {
    fontFamily: fontes.leitura,
    fontSize: 10,
    lineHeight: 12,
    color: cores.apoio,
  },
});
