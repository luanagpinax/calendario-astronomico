import { StyleSheet } from 'react-native';

import { cores, espacos, fontes, medidas, raios, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .calendario
  'calendario': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'calendario__conteudo': {
    paddingHorizontal: medidas.margemLateral,
    paddingTop: espacos.md,
  },
  'calendario__titulo': {
    ...texto('tela'),
    fontSize: 26,
    lineHeight: 32,
  },
  'calendario__mes': {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: espacos.sm,
  },
  'calendario__secao': {
    marginTop: 30,
  },
  'calendario__titulo-secao': {
    marginBottom: espacos.sm,
  },
  'calendario__vazio': {
    alignItems: 'center',
    gap: 10,
    paddingVertical: espacos['2xl'],
    paddingHorizontal: espacos.md,
  },
  'calendario__lua-nome': {
    fontFamily: fontes.textoSemiBold,
  },

  // Bloco: .botao-do-mes (redondo de 48 dp)
  'botao-do-mes': {
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: medidas.botaoIcone / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: cores.linha,
    backgroundColor: cores.veuCeu,
  },
  'botao-do-mes--desativado': { opacity: 0.35 },
  'botao-do-mes--pressionado': { transform: [{ scale: 0.94 }] },

  // Bloco: .grade (7 colunas)
  'grade': {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
    rowGap: espacos.xs,
  },
  'grade__casa': {
    width: `${100 / 7}%`,
    alignItems: 'center',
  },
  'grade__semana': {
    ...texto('leituraPequena'),
    fontSize: 10,
    color: cores.apoio,
    paddingBottom: 6,
  },

  // Bloco: .dia (círculo de 48 dp: área de toque do Material 3)
  'dia': {
    width: medidas.areaDeToque,
    height: medidas.areaDeToque,
    borderRadius: medidas.areaDeToque / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  'dia__numero': {
    fontFamily: fontes.leitura,
    fontSize: 13,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
    color: cores.texto,
  },
  'dia__sem-marca': {
    height: 14,
  },
  'dia--com-evento': {
    borderColor: cores.bordaCampo,
  },
  'dia--selecionado': {
    backgroundColor: cores.violetaFundo,
    borderColor: cores.violeta,
  },

  // Bloco: .ponto (marca de evento)
  'ponto': {
    width: 6,
    height: 6,
    borderRadius: raios.pilula,
    marginVertical: 4,
  },
  'ponto--visivel': { backgroundColor: cores.visivel },
  'ponto--parcial': { backgroundColor: cores.parcial },
  'ponto--nao-visivel': { borderWidth: 1.5, borderColor: cores.apoio },

  // Bloco: .legenda
  'legenda': {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: espacos.sm,
    marginTop: 14,
  },
  'legenda__item': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
