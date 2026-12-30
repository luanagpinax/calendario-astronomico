import { StyleSheet } from 'react-native';

import { areaDeToque, cores, espacos, medidas, raios, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .escolher-local
  'escolher-local': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'escolher-local__voltar': {
    position: 'absolute',
    left: espacos.lg,
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: medidas.botaoIcone / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.veuCeu,
    borderWidth: 1,
    borderColor: cores.linha,
  },
  'escolher-local__painel': {
    paddingHorizontal: medidas.margemLateral,
    paddingTop: espacos['2xl'],
  },
  'escolher-local__subtitulo': {
    marginTop: espacos.sm,
  },
  'escolher-local__formulario': {
    gap: espacos.lg,
    marginTop: 22,
  },
  'escolher-local__divisor': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    marginVertical: espacos.xs,
  },
  'escolher-local__divisor-linha': {
    flex: 1,
    height: 1,
    backgroundColor: cores.linha,
  },
  'escolher-local__aviso': {
    gap: espacos.sm,
    padding: espacos.lg,
    borderRadius: raios.campo,
    backgroundColor: cores.superficieAlta,
    borderWidth: 1,
    borderColor: cores.linha,
  },
  'escolher-local__aviso-linha': {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.md,
  },
  'escolher-local__aviso-texto': {
    flex: 1,
  },
  'escolher-local__aviso-acao': {
    alignSelf: 'flex-start',
  },
  'escolher-local__status': {
    ...texto('apoio'),
    color: cores.apoio,
    textAlign: 'center',
  },

  // Bloco: .resultados (lista de cidades)
  'resultados': {
    marginTop: espacos.sm,
  },
  'resultados__item': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.md,
    minHeight: 64,
    paddingVertical: espacos.md,
    paddingRight: espacos.sm,
    borderBottomWidth: 1,
    borderBottomColor: cores.linha,
  },
  'resultados__textos': {
    flex: 1,
    gap: espacos.xs,
  },
  'resultados__nome': {
    ...texto('corpo'),
    fontFamily: texto('rotulo').fontFamily,
    color: cores.texto,
  },
  'resultados__vazio': {
    gap: espacos.xs,
    paddingVertical: espacos['2xl'],
  },

  // Bloco: .explicacao (antes do pedido de permissão do Android)
  'explicacao': {
    gap: espacos.lg,
    marginTop: 22,
  },
  'explicacao__icone': {
    width: medidas.botao,
    height: medidas.botao,
    borderRadius: medidas.botao / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.violetaFundo,
  },
  'explicacao__pontos': {
    gap: espacos.md,
  },
  'explicacao__ponto': {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espacos.md,
  },
  'explicacao__ponto-texto': {
    flex: 1,
  },
  'explicacao__alternativa': {
    ...areaDeToque(),
    alignItems: 'center',
  },

  // Bloco: .carregando (procurando o local que a conta já tem)
  'carregando': {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: espacos.lg,
    backgroundColor: cores.plateia,
  },

  // Modificadores
  'escolher-local__status--guardando': {
    marginTop: espacos.lg,
  },
  'resultados__item--pressionado': {
    backgroundColor: cores.superficie,
  },
});
