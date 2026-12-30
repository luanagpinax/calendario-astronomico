import { useEffect } from 'react';

import { carregarLocal } from '@/services/local/localService';

import { useSessaoStore } from './useSessaoStore';

/**
 * Assim que alguém entra, procura o local que essa conta já escolheu
 * (no aparelho e no Supabase). Enquanto procura, localConferido fica false
 * e a tela Escolher local mostra "carregando" em vez do formulário.
 */
export function useLocalDaConta(): void {
  const usuarioId = useSessaoStore((s) => s.usuario?.id);
  const localConferido = useSessaoStore((s) => s.localConferido);
  const definirLocal = useSessaoStore((s) => s.definirLocal);

  useEffect(() => {
    if (!usuarioId || localConferido) return;
    let ativo = true;
    carregarLocal(usuarioId)
      .catch(() => null)
      .then((local) => {
        // Só aplica se ainda for a mesma pessoa e ninguém escolheu um local nesse meio-tempo.
        const atual = useSessaoStore.getState();
        if (ativo && atual.usuario?.id === usuarioId && !atual.localConferido) definirLocal(local);
      });
    return () => {
      ativo = false;
    };
  }, [usuarioId, localConferido, definirLocal]);
}
