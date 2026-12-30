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
  /**
   * true depois que a pessoa abre o link de senha nova: ela já está logada,
   * mas as rotas protegidas só mostram a tela Senha nova até ela trocar a senha.
   */
  redefinindoSenha: boolean;
  definirUsuario: (usuario: Usuario | null) => void;
  definirLocal: (local: LocalEscolhido | null) => void;
  definirRedefinindoSenha: (redefinindo: boolean) => void;
}

export const useSessaoStore = create<EstadoDaSessao>()((set) => ({
  usuario: null,
  local: null,
  localConferido: false,
  redefinindoSenha: false,
  definirUsuario: (usuario) =>
    set((estado) => {
      // A mesma pessoa (sessão renovada): mantém o local. Outra pessoa ou saída: esquece.
      if (usuario && estado.usuario?.id === usuario.id) return { usuario };
      return { usuario, local: null, localConferido: false, ...(usuario ? {} : { redefinindoSenha: false }) };
    }),
  definirLocal: (local) => set({ local, localConferido: true }),
  definirRedefinindoSenha: (redefinindoSenha) => set({ redefinindoSenha }),
}));
