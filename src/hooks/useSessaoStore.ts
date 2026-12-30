/**
 * Estado global da sessão (Zustand): quem está logado e o local escolhido.
 * O login em si é feito pelo Supabase; este store só guarda o resultado
 * para as telas e as rotas protegidas lerem.
 */
import { create } from 'zustand';

import type { Usuario } from '@/services/auth/tipos';

export interface LocalEscolhido {
  nome: string;
  latitude: number;
  longitude: number;
  /** Fuso IANA do local, como "America/Sao_Paulo". Horários são exibidos nele. */
  fuso: string;
}

interface EstadoDaSessao {
  usuario: Usuario | null;
  local: LocalEscolhido | null;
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
  redefinindoSenha: false,
  definirUsuario: (usuario) => set(usuario ? { usuario } : { usuario: null, local: null, redefinindoSenha: false }),
  definirLocal: (local) => set({ local }),
  definirRedefinindoSenha: (redefinindoSenha) => set({ redefinindoSenha }),
}));
