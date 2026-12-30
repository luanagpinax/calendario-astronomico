/**
 * Segue o "Remover animações" do Android (AccessibilityInfo).
 * Com ele ligado, o céu fica parado e as telas trocam sem movimento.
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReduzirMovimento(): boolean {
  const [reduzir, setReduzir] = useState(false);

  useEffect(() => {
    let ativo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((valor) => ativo && setReduzir(valor))
      .catch(() => undefined);
    const inscricao = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduzir);
    return () => {
      ativo = false;
      inscricao.remove();
    };
  }, []);

  return reduzir;
}
