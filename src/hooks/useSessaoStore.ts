/**
 * Estado global da sessão (Zustand): quem está logado e o local escolhido.
 * O login em si é feito pelo Supabase; este store só guarda o resultado
 * para as telas e as rotas protegidas lerem.
 */
import { create } from 'zustand';

import type { Usuario } from '@/services/auth/tipos';
import type { LocalEscolhido } from '@/services/local/tipos';

export type { LocalEscolhido };

interface EstadoDaSessao {
  usuario: Usuario | null;
  local: LocalEscolhido | null;
  /** true depois que o local da conta foi procurado (no aparelho e no Supabase). */
  localConferido: boolean;
  definirUsuario: (usuario: Usuario | null) => void;
  definirLocal: (local: LocalEscolhido | null) => void;
}

export const useSessaoStore = create<EstadoDaSessao>()((set) => ({
  usuario: null,
  local: null,
  localConferido: false,
  definirUsuario: (usuario) =>
    set((estado) => {
      // A mesma pessoa (sessão renovada): mantém o local. Outra pessoa ou saída: esquece.
      if (usuario && estado.usuario?.id === usuario.id) return { usuario };
      return { usuario, local: null, localConferido: false };
    }),
  definirLocal: (local) => set({ local, localConferido: true }),
}));
