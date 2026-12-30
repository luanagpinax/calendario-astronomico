import { StyleSheet } from 'react-native';

import { cores, espacos, fontes, medidas, raios, sombraCartao, texto } from '@/theme';

export const estilos = StyleSheet.create({
  // Bloco: .inicio
  'inicio': {
    flex: 1,
    backgroundColor: cores.plateia,
  },

  // Elementos
  'inicio__fundo': {
    ...StyleSheet.absoluteFill,
  },
  'inicio__conteudo': {
    paddingHorizontal: medidas.margemLateral,
  },
  'inicio__estado': {
    gap: espacos.md,
    padding: espacos.xl,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficieAlta,
    borderWidth: 1,
    borderColor: cores.linha,
  },
  'inicio__secao': {
    marginTop: espacos['3xl'],
  },
  'inicio__titulo-secao': {
    marginBottom: espacos.sm,
  },
  'inicio__fuso': {
    marginTop: espacos.xl,
  },
  'inicio__topo': {
    position: 'absolute',
    left: espacos.md,
    right: espacos.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  // Bloco: .sessao (cartão da sessão, DESIGN.md cartao-sessao)
  'sessao': {
    gap: espacos.md,
    padding: espacos.xl,
    borderRadius: raios.cartao,
    backgroundColor: cores.superficieAlta,
    borderWidth: 1,
    borderColor: cores.linha,
    ...sombraCartao(),
  },
  'sessao__info': {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 10,
    rowGap: espacos.sm,
  },
  'sessao__hora': {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  'sessao__leitura': {
    ...texto('leitura'),
    color: cores.ambar,
  },
  'sessao__botoes': {
    flexDirection: 'row',
    gap: 10,
    marginTop: espacos.xs,
  },
  'sessao__botao': {
    flex: 1,
  },

  // Bloco: .local (botão "Céu de" sobre o domo)
  'local': {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacos.sm,
    minHeight: medidas.areaDeToque,
    maxWidth: '75%',
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: raios.pilula,
    backgroundColor: cores.veuCeu,
    borderWidth: 1,
    borderColor: cores.linha,
  },
  'local__texto': {
    flexShrink: 1,
  },
  'local__rotulo': {
    ...texto('leituraPequena'),
    color: cores.apoio,
  },
  'local__nome': {
    fontFamily: fontes.textoSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: cores.texto,
  },
  'local--pressionado': {
    transform: [{ scale: 0.96 }],
  },

  // Bloco: .avatar
  'avatar': {
    width: medidas.botaoIcone,
    height: medidas.botaoIcone,
    borderRadius: medidas.botaoIcone / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.texto,
  },
  'avatar__letra': {
    fontFamily: fontes.tituloBold,
    fontSize: 16,
    color: cores.plateia,
  },
});
