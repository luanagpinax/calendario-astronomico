/**
 * Permissão de notificações do Android, para a aba Avisos, a tela que explica
 * as notificações e a linha "Notificações" de Ajustes.
 *
 * Relê a permissão sempre que o app volta para a frente: a pessoa pode ter
 * ligado ou desligado as notificações nas configurações do aparelho.
 */
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';

import { abrirConfiguracoesDoAparelho, lerPermissao, pedirPermissao } from '@/services/avisos/notificacoesService';

import { useAvisosStore } from './useAvisosStore';

/** Frase curta da situação, como no protótipo (Ajustes > Notificações). */
export const rotuloDaPermissao = {
  permitida: 'Permitidas',
  bloqueada: 'Desligadas no Android',
  perguntar: 'Ainda não pedimos',
} as const;

export function usePermissaoDeAvisos() {
  const permissao = useAvisosStore((s) => s.permissao);
  const definirPermissao = useAvisosStore((s) => s.definirPermissao);

  useEffect(() => {
    let ativo = true;
    const reler = () =>
      lerPermissao().then((situacao) => {
        if (ativo) definirPermissao(situacao);
      });
    reler();
    const inscricao = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') reler();
    });
    return () => {
      ativo = false;
      inscricao.remove();
    };
  }, [definirPermissao]);

  /** Mostra o pedido do Android. Use depois da folha que explica (pages/permitir-avisos). */
  const pedir = useCallback(async () => {
    const situacao = await pedirPermissao();
    definirPermissao(situacao);
    return situacao;
  }, [definirPermissao]);

  return { permissao, pedir, abrirConfiguracoes: abrirConfiguracoesDoAparelho };
}
