/**
 * Estado dos avisos que várias telas leem ao mesmo tempo (Zustand):
 * a permissão de notificações do Android. As preferências ficam no
 * TanStack Query (usePreferenciasDeAvisos), porque a cópia oficial é a da conta.
 */
import { create } from 'zustand';

import type { SituacaoDaPermissao } from '@/services/avisos';

interface EstadoDosAvisos {
  /** null enquanto o app ainda não perguntou ao Android. */
  permissao: SituacaoDaPermissao | null;
  definirPermissao: (permissao: SituacaoDaPermissao) => void;
}

export const useAvisosStore = create<EstadoDosAvisos>()((set) => ({
  permissao: null,
  definirPermissao: (permissao) => set({ permissao }),
}));
