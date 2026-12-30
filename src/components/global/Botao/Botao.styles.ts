import { StyleSheet } from 'react-native';

import { centroEmLinha, cores, espacos, fontes, medidas, pilula } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .botao
  'botao': {
    ...centroEmLinha(),
    ...pilula(medidas.botao),
    gap: 10,
    paddingHorizontal: espacos['2xl'],
    alignSelf: 'flex-start',
  },

  // Elementos
  'botao__rotulo': {
    fontFamily: fontes.tituloBold,
    fontSize: 16,
    lineHeight: 22,
  },
  'botao__selo-google': {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: cores.branco,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modificadores de variante
  'botao--principal': {
    backgroundColor: cores.ambar,
  },
  'botao--ligado': {
    backgroundColor: 'rgba(255, 184, 92, 0.1)',
    borderWidth: 1.5,
    borderColor: cores.ambar,
  },
  'botao--contorno': {
    borderWidth: 1.5,
    borderColor: cores.bordaCampo,
  },
  'botao--texto': {
    minHeight: medidas.areaDeToque,
    paddingHorizontal: espacos.md,
  },
  'botao--perigo': {
    backgroundColor: cores.perigo,
  },
  'botao--google': {
    backgroundColor: cores.googleFundo,
    borderWidth: 1,
    borderColor: cores.googleBorda,
    paddingLeft: espacos.md,
    paddingRight: 22,
  },

  // Modificadores de estado
  'botao--largo': { alignSelf: 'stretch' },
  'botao--pressionado': { transform: [{ scale: 0.97 }] },
  'botao--desativado': { opacity: 0.6 },

  // Modificadores do rótulo por variante
  'botao__rotulo--principal': { color: cores.ambarEscuro },
  'botao__rotulo--ligado': { color: cores.ambar },
  'botao__rotulo--contorno': { color: cores.texto },
  'botao__rotulo--texto': {
    color: cores.texto,
    textDecorationLine: 'underline',
    textDecorationColor: cores.bordaCampo,
  },
  'botao__rotulo--perigo': { color: cores.branco },
  'botao__rotulo--google': {
    color: cores.googleTexto,
    // Roboto é a fonte do sistema no Android e a pedida pelo botão do Google.
    fontFamily: undefined,
    fontWeight: '500',
  },
});
