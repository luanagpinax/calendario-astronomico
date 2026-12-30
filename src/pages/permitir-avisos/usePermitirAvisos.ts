/**
 * ViewModel da tela que explica as notificações antes do pedido do Android.
 *
 * Aberta por "Avisar antes" (com o evento) ou por "Permitir notificações" na
 * aba Avisos (sem evento). Continuar mostra o pedido do Android e, se veio de
 * um evento, liga o aviso dele, mesmo que a pessoa negue (como no protótipo:
 * o aviso fica marcado e a aba Avisos explica que as notificações estão desligadas).
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { usePermissaoDeAvisos } from '@/hooks/usePermissaoDeAvisos';
import { usePreferenciasDeAvisos } from '@/hooks/usePreferenciasDeAvisos';

export function usePermitirAvisos() {
  const router = useRouter();
  const { evento } = useLocalSearchParams<{ evento?: string }>();
  const { permissao, pedir, abrirConfiguracoes } = usePermissaoDeAvisos();
  const { definirAvisoDoEvento } = usePreferenciasDeAvisos();
  const [pedindo, setPedindo] = useState(false);
  /** O Android não pergunta mais: só nas configurações do aparelho. */
  const bloqueada = permissao === 'bloqueada';

  const fechar = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/avisos');
  };

  const continuar = async () => {
    if (bloqueada) {
      await abrirConfiguracoes();
      fechar();
      return;
    }
    setPedindo(true);
    try {
      await pedir();
      if (evento) definirAvisoDoEvento(evento, true);
    } finally {
      setPedindo(false);
      fechar();
    }
  };

  return {
    bloqueada,
    pedindo,
    rotuloDoBotao: bloqueada ? 'Abrir configurações' : 'Continuar',
    continuar,
    agoraNao: fechar,
  };
}
