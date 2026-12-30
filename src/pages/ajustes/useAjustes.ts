import { useMutation } from '@tanstack/react-query';

import { useSessaoStore } from '@/hooks/useSessaoStore';
import { sair } from '@/services/auth/authService';

/** ViewModel provisório de Ajustes: por enquanto só Sair. */
export function useAjustes() {
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const saida = useMutation({ mutationFn: sair, onSettled: () => definirUsuario(null) });
  return {
    saindo: saida.isPending,
    sair: () => saida.mutate(),
  };
}
