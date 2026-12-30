import { StyleSheet } from 'react-native';

import { cores, espacos, fontes, medidas, raios, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .detalhe
  'detalhe': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'detalhe__fundo': {
    ...StyleSheet.absoluteFill,
  },
  'detalhe__veu': {
    ...StyleSheet.absoluteFill,
    backgroundColor: cores.veuDoDetalhe,
  },
  'detalhe__estado': {
    gap: espacos.md,
    padding: medidas.margemLateral,
  },

  // Bloco: .folha (sobe por cima do domo, cantos de 30 dp)
  'folha': {
    paddingHorizontal: medidas.margemLateral,
    borderTopLeftRadius: raios.folha,
    borderTopRightRadius: raios.folha,
    borderTopWidth: 1,
    borderColor: cores.linha,
    backgroundColor: cores.plateia,
    boxShadow: [{ offsetX: 0, offsetY: -30, blurRadius: 60, spreadDistance: -20, color: cores.sombra }],
  },
  'folha__alca': {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 4,
    backgroundColor: cores.bordaCampo,
    marginTop: 10,
    marginBottom: espacos.lg,
  },
  'folha__data': {
    marginTop: 6,
    marginBottom: 10,
  },

  // Bloco: .relogio (relógio do céu)
  'relogio': {
    gap: 6,
    paddingTop: espacos.lg,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: cores.linha,
  },
  'relogio__linha': {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: espacos.md,
  },
  'relogio__hora': {
    ...texto('leitura'),
    fontSize: 32,
    lineHeight: 40,
    color: cores.ambar,
  },
  'relogio__hora--outra': {
    color: cores.texto,
  },
  'relogio__posicao': {
    flexShrink: 1,
    textAlign: 'right',
  },
  'relogio__trilho-area': {
    height: medidas.areaDeToque,
    justifyContent: 'center',
  },
  'relogio__trilho': {
    height: 4,
    borderRadius: 4,
    backgroundColor: cores.violeta,
  },
  'relogio__pino': {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: cores.texto,
    borderWidth: 4,
    borderColor: cores.violeta,
    boxShadow: [{ offsetX: 0, offsetY: 0, blurRadius: 0, spreadDistance: 6, color: cores.violetaHalo }],
  },

  // Bloco: .cobertura (barra do Sol coberto, simulação)
  'cobertura': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: espacos.sm,
  },
  'cobertura__barra': {
    flex: 1,
    height: 6,
    borderRadius: 6,
    backgroundColor: cores.superficieAlta,
    overflow: 'hidden',
  },
  'cobertura__preenchido': {
    height: '100%',
    borderRadius: 6,
    backgroundColor: cores.ambar,
  },
  'cobertura__valor': {
    ...texto('leituraPequena'),
    fontSize: 13,
    color: cores.texto,
    minWidth: 44,
    textAlign: 'right',
  },

  // Bloco: .perigo (proteja os olhos)
  'perigo': {
    flexDirection: 'row',
    gap: espacos.md,
    marginTop: espacos.xl,
    padding: espacos.lg,
    borderRadius: espacos.xl,
    backgroundColor: cores.parcialFundo,
  },
  'perigo__texto': {
    ...texto('corpo'),
    flex: 1,
    color: cores.parcial,
  },
  'perigo__forte': {
    fontFamily: fontes.textoSemiBold,
  },

  // Bloco: .bloco (seções de texto)
  'bloco': {
    gap: espacos.sm,
    marginTop: espacos['2xl'],
  },

  // Bloco: .foto
  'foto': {
    marginTop: espacos['2xl'],
  },
  'foto__imagem': {
    width: '100%',
    aspectRatio: 7 / 4,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficie,
  },
  'foto__credito': {
    marginTop: espacos.sm,
  },

  // Bloco: .rodape (botão de aviso fixo embaixo)
  'rodape': {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 18,
    paddingHorizontal: medidas.margemLateral,
  },
});
