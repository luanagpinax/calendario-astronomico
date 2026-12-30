import { StyleSheet } from 'react-native';

import { areaDeToque, centroEmLinha, cores, espacos, medidas, pilula, raios } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .avisos
  'avisos': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'avisos__rolagem': {
    paddingTop: espacos.md,
    paddingHorizontal: medidas.margemLateral,
    paddingBottom: espacos['3xl'],
  },
  'avisos__secao': {
    gap: espacos.sm,
    marginTop: espacos['3xl'],
  },
  'avisos__alerta': {
    flexDirection: 'row',
    gap: espacos.md,
    marginTop: espacos.lg,
    padding: espacos.lg,
    borderRadius: raios.campo,
    backgroundColor: cores.erroFundo,
  },
  'avisos__lembrete': {
    flexDirection: 'row',
    gap: espacos.md,
    marginTop: espacos.lg,
    padding: espacos.lg,
    borderRadius: raios.campo,
    borderWidth: 1,
    borderColor: cores.linha,
    backgroundColor: cores.superficie,
  },
  'avisos__alerta-texto': {
    flex: 1,
  },
  'avisos__alerta-botao': {
    ...areaDeToque(),
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  'avisos__alerta-rotulo': {
    textDecorationLine: 'underline',
  },
  'avisos__lembrete-rotulo': {
    color: cores.ambar,
    textDecorationLine: 'underline',
  },
  'avisos__carregando': {
    ...centroEmLinha(),
    justifyContent: 'flex-start',
    gap: espacos.md,
    minHeight: medidas.linhaDaLista,
  },
  'avisos__vazio': {
    gap: espacos.sm,
    alignItems: 'flex-start',
    paddingVertical: espacos.lg,
  },
  'avisos__chips': {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacos.sm,
    marginTop: espacos.xs,
  },
  'avisos__tipos': {
    marginTop: espacos.xs,
  },
  'avisos__tipo': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.lg,
    minHeight: medidas.botao,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.linha,
  },
  'avisos__tipo-rotulo': {
    flex: 1,
  },
  'avisos__fuso': {
    marginTop: espacos['2xl'],
  },

  // Bloco: .chip (filtro do Material 3, escolha única)
  'chip': {
    ...centroEmLinha(),
    ...pilula(medidas.areaDeToque),
    gap: espacos.xs,
    paddingHorizontal: espacos.lg,
    borderWidth: 1,
    borderColor: cores.bordaCampo,
  },
  'chip--escolhido': {
    backgroundColor: cores.violetaFundo,
    borderColor: cores.violeta,
    paddingLeft: espacos.md,
  },
  'chip--pressionado': {
    opacity: 0.8,
  },

  // Bloco: .sessao (linha da lista de sessões marcadas)
  'sessao': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.lg,
    minHeight: medidas.linhaDaLista,
    paddingVertical: espacos.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.linha,
  },
  'sessao--pressionada': {
    backgroundColor: cores.superficie,
  },
  'sessao__data': {
    width: medidas.circuloDaData,
    height: medidas.circuloDaData,
    borderRadius: raios.pilula,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: cores.linha,
    backgroundColor: cores.superficie,
  },
  'sessao__dia': {
    fontSize: 20,
    lineHeight: 24,
  },
  'sessao__textos': {
    flex: 1,
    gap: 2,
  },
});
