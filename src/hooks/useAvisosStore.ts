/**
 * Estado dos avisos que várias telas leem ao mesmo tempo (Zustand):
 * a permissão de notificações do Android e a folha que explica as notificações. As preferências ficam no
 * TanStack Query (usePreferenciasDeAvisos), porque a cópia oficial é a da conta.
 */
import { create } from 'zustand';

import type { SituacaoDaPermissao } from '@/services/avisos';

interface EstadoDosAvisos {
  /** null enquanto o app ainda não perguntou ao Android. */
  permissao: SituacaoDaPermissao | null;
  /**
   * Folha que explica as notificações antes do pedido do Android.
   * null: fechada. { eventoId }: aberta por "Avisar antes" (liga o aviso ao continuar).
   */
  pedidoDePermissao: { eventoId?: string } | null;
  definirPermissao: (permissao: SituacaoDaPermissao) => void;
  abrirPedidoDePermissao: (eventoId?: string) => void;
  fecharPedidoDePermissao: () => void;
}

export const useAvisosStore = create<EstadoDosAvisos>()((set) => ({
  permissao: null,
  pedidoDePermissao: null,
  definirPermissao: (permissao) => set({ permissao }),
  abrirPedidoDePermissao: (eventoId) => set({ pedidoDePermissao: { eventoId } }),
  fecharPedidoDePermissao: () => set({ pedidoDePermissao: null }),
}));
