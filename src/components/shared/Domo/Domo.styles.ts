import { StyleSheet } from 'react-native';

import { cores, espacos, fontes, raios } from '@/theme';

import { ALTURA_DA_SILHUETA } from './geometria';

export const estilos = StyleSheet.create({
  // Bloco: .domo
  'domo': {
    overflow: 'hidden',
    backgroundColor: cores.zenite,
  },

  // Elementos
  /** Camadas decorativas (céu, estrelas, evento, silhueta), escondidas do TalkBack. */
  'domo__desenho': {
    ...StyleSheet.absoluteFill,
  },
  'domo__ceu': {
    ...StyleSheet.absoluteFill,
  },
  'domo__estrelas': {
    position: 'absolute',
  },
  /** Esmaece as estrelas perto do horizonte. */
  'domo__bruma': {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 60 + ALTURA_DA_SILHUETA,
  },
  'domo__camada': {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  'domo__silhueta': {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
  'domo__pontos': {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: espacos.lg,
  },
  'domo__ponto': {
    fontFamily: fontes.leitura,
    fontSize: 10,
    lineHeight: 14,
    color: cores.apoio,
    opacity: 0.8,
  },
  'domo__marcador': {
    position: 'absolute',
    width: 240,
    alignItems: 'center',
  },
  'domo__marcador-texto': {
    fontFamily: fontes.leitura,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: cores.texto,
    backgroundColor: cores.veuCeu,
    borderWidth: 1,
    borderColor: cores.linha,
    borderRadius: raios.pilula,
    paddingVertical: 5,
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
});
