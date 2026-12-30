import Svg, { Circle, Path } from 'react-native-svg';

import { cores } from '@/theme';

import { caminhoDaParteClara } from './caminhoDaLua';

export interface LuaProps {
  /** De 0 (nova) a 1 (cheia). */
  fracaoIluminada: number;
  /** Lado claro visto do local: esquerda para a crescente no hemisfério sul. */
  ladoIluminado: 'esquerda' | 'direita';
  tamanho: number;
  /** Contorno do disco escuro (mais forte nas marcas pequenas do calendário). */
  contorno?: number;
}

/** A Lua desenhada na fase do dia, como se vê do local escolhido. Decorativa: o texto ao lado diz a fase. */
export function Lua({ fracaoIluminada, ladoIluminado, tamanho, contorno = 3 }: LuaProps) {
  const clara = caminhoDaParteClara(fracaoIluminada, ladoIluminado, 50, 50, 40);
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={50} cy={50} r={40} fill={cores.superficie} stroke={cores.bordaCampo} strokeWidth={contorno} />
      {clara !== '' && <Path d={clara} fill={cores.luaClara} />}
    </Svg>
  );
}
