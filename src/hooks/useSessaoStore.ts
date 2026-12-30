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
  definirUsuario: (usuario: Usuario | null) => void;
  definirLocal: (local: LocalEscolhido | null) => void;
}

export const useSessaoStore = create<EstadoDaSessao>()((set) => ({
  usuario: null,
  local: null,
  definirUsuario: (usuario) => set(usuario ? { usuario } : { usuario: null, local: null }),
  definirLocal: (local) => set({ local }),
}));
