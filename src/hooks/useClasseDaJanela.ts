/**
 * Classe de largura da janela do Material 3: compacta (celular em pé),
 * média (tablet em pé, celular dobrável aberto) e expandida (tablet deitado).
 * Vem da largura da janela, não do modelo do aparelho, para valer também
 * em tela dividida e janelas do Android.
 */
import { useWindowDimensions } from 'react-native';

export type ClasseDaJanela = 'compacta' | 'media' | 'expandida';

/** Limites do Material 3, em dp. */
export const LIMITE_MEDIA = 600;
export const LIMITE_EXPANDIDA = 840;

export function classeDaJanela(largura: number): ClasseDaJanela {
  if (largura >= LIMITE_EXPANDIDA) return 'expandida';
  if (largura >= LIMITE_MEDIA) return 'media';
  return 'compacta';
}

export function useClasseDaJanela(): ClasseDaJanela {
  const { width } = useWindowDimensions();
  return classeDaJanela(width);
}
