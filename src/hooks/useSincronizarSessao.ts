import { useEffect, useState } from 'react';

import { obterUsuarioAtual, observarSessao } from '@/services/auth/authService';

import { useSessaoStore } from './useSessaoStore';

/**
 * Lê a sessão guardada no aparelho ao abrir o app e acompanha as mudanças
 * (entrar, sair, sessão expirada). Devolve true enquanto a primeira leitura
 * não termina, para a tela de abertura esperar.
 */
export function useSincronizarSessao(): boolean {
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;
    obterUsuarioAtual()
      .then((usuario) => ativo && definirUsuario(usuario))
      .catch(() => ativo && definirUsuario(null))
      .finally(() => ativo && setCarregando(false));

    const pararDeOuvir = observarSessao(definirUsuario);
    return () => {
      ativo = false;
      pararDeOuvir();
    };
  }, [definirUsuario]);

  return carregando;
}
