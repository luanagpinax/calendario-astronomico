/**
 * Uma imagem por tipo de evento, guardada dentro do app, com o crédito que a
 * licença pede. Fontes, autores e licenças: design/imagens/CREDITOS.md.
 *
 * As fotos são de eventos parecidos de outros anos; o crédito diz onde e quando.
 * Por enquanto vão os quadros parados: as versões animadas (eclipse e fases)
 * precisam de um leitor de WebP animado que o app ainda não tem.
 */
import type { ImageSourcePropType } from 'react-native';

import type { EventoAstronomico } from '@/services/astronomia';

export interface ImagemDoEvento {
  fonte: ImageSourcePropType;
  /** Descrição para o TalkBack. */
  descricao: string;
  /** Linha de crédito que aparece logo abaixo da imagem. */
  credito: string;
}

const eclipseDoSol: ImagemDoEvento = {
  fonte: require('../../../assets/imagens/eventos/eclipse-anular-still.webp'),
  descricao: 'O Sol coberto pela Lua até formar um anel',
  credito: 'Eclipse solar anular de 2023 em Albuquerque, EUA · NASA/Paul Morris',
};

const superlua: ImagemDoEvento = {
  fonte: require('../../../assets/imagens/eventos/superlua.webp'),
  descricao: 'Lua cheia grande e brilhante no céu escuro',
  credito: 'Superlua de 2014, em Washington, EUA · NASA/Bill Ingalls',
};

const fasesDaLua: ImagemDoEvento = {
  fonte: require('../../../assets/imagens/eventos/fases-lua-still.webp'),
  descricao: 'A Lua parcialmente iluminada, vista do hemisfério sul',
  credito: 'Fases da Lua em 2027, vistas do hemisfério sul · Visualização: NASA SVS, com dados da sonda LRO',
};

const meteoros: ImagemDoEvento = {
  fonte: require('../../../assets/imagens/eventos/meteoros.webp'),
  descricao: 'Céu estrelado com um meteoro riscando acima de pinheiros',
  credito: 'Meteoro das Perseidas de 2025, nos EUA · NASA/Bill Ingalls',
};

/** Eclipse da Lua usa a foto da superlua até a foto do eclipse penumbral chegar (CREDITOS.md). */
const eclipseDaLua: ImagemDoEvento = {
  ...superlua,
  credito: `${superlua.credito}. Num eclipse, a Lua escurece`,
};

export function imagemDoEvento(evento: EventoAstronomico): ImagemDoEvento {
  switch (evento.tipo) {
    case 'eclipse':
      return evento.astro === 'sol' ? eclipseDoSol : eclipseDaLua;
    case 'chuva-de-meteoros':
      return meteoros;
    case 'fase-da-lua':
      return evento.fase === 'cheia' ? superlua : fasesDaLua;
  }
}

/** Todas as imagens, sem repetir, para a tela de créditos. */
export const todasAsImagens: readonly ImagemDoEvento[] = [eclipseDoSol, superlua, fasesDaLua, meteoros];
