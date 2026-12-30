/**
 * ViewModel da folha que explica as notificações antes do pedido do Android.
 *
 * Aberta por "Avisar antes" (com o evento) ou por "Permitir notificações" na
 * aba Avisos (sem evento). Continuar mostra o pedido do Android e, se veio de
 * um evento, liga o aviso dele, mesmo que a pessoa negue (como no protótipo:
 * o aviso fica marcado e a aba Avisos explica que as notificações estão desligadas).
 */
import { useState } from 'react';

import { useAvisosStore } from '@/hooks/useAvisosStore';
import { usePermissaoDeAvisos } from '@/hooks/usePermissaoDeAvisos';
import { usePreferenciasDeAvisos } from '@/hooks/usePreferenciasDeAvisos';

export function usePermitirAvisos() {
  const pedido = useAvisosStore((s) => s.pedidoDePermissao);
  const fechar = useAvisosStore((s) => s.fecharPedidoDePermissao);
  const { permissao, pedir, abrirConfiguracoes } = usePermissaoDeAvisos();
  const { definirAvisoDoEvento } = usePreferenciasDeAvisos();
  const [pedindo, setPedindo] = useState(false);
  /** O Android não pergunta mais: só nas configurações do aparelho. */
  const bloqueada = permissao === 'bloqueada';

  const continuar = async () => {
    const eventoId = pedido?.eventoId;
    if (bloqueada) {
      fechar();
      if (eventoId) definirAvisoDoEvento(eventoId, true);
      await abrirConfiguracoes();
      return;
    }
    setPedindo(true);
    try {
      await pedir();
      if (eventoId) definirAvisoDoEvento(eventoId, true);
    } finally {
      setPedindo(false);
      fechar();
    }
  };

  return {
    visivel: pedido !== null,
    bloqueada,
    pedindo,
    rotuloDoBotao: bloqueada ? 'Abrir configurações' : 'Continuar',
    continuar,
    agoraNao: fechar,
  };
}
