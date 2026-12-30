/**
 * Botão "Avisar antes" de um evento (Início, Calendário e Detalhe do evento).
 *
 * Uso no ViewModel da tela:
 *   const aviso = useAvisoDoEvento(evento);   // evento: { id, categoria, titulo }
 *   aviso.ligado                              // mostra "Aviso ligado · 1 dia antes"
 *   const frase = aviso.alternar();           // frase para o aviso rápido (snackbar), ou null
 *
 * Na primeira vez, antes do pedido do Android, abre a tela que explica as
 * notificações (pages/permitir-avisos). Ela liga o aviso do evento se a pessoa continuar.
 */
import { useCallback } from 'react';

import { avisoLigado, rotuloDaAntecedencia, type EventoParaAviso } from '@/services/avisos';

import { useAvisosStore } from './useAvisosStore';
import { usePreferenciasDeAvisos } from './usePreferenciasDeAvisos';

export function useAvisoDoEvento(evento: Pick<EventoParaAviso, 'id' | 'categoria' | 'titulo'> | null) {
  const permissao = useAvisosStore((s) => s.permissao);
  const abrirPedidoDePermissao = useAvisosStore((s) => s.abrirPedidoDePermissao);
  const { preferencias, escolhas, definirAvisoDoEvento } = usePreferenciasDeAvisos();
  const ligado = evento ? avisoLigado(evento, preferencias, escolhas) : false;
  const antecedencia = rotuloDaAntecedencia[preferencias.antecedencia].toLowerCase();

  const alternar = useCallback((): string | null => {
    if (!evento) return null;
    if (ligado) {
      definirAvisoDoEvento(evento.id, false);
      return `Aviso desligado para ${evento.titulo}.`;
    }
    if (permissao !== 'permitida' && permissao !== 'bloqueada') {
      abrirPedidoDePermissao(evento.id);
      return null;
    }
    definirAvisoDoEvento(evento.id, true);
    return permissao === 'bloqueada'
      ? 'Aviso marcado, mas as notificações estão desligadas no Android.'
      : `Combinado. Te chamamos ${antecedencia} da sessão.`;
  }, [evento, ligado, permissao, abrirPedidoDePermissao, definirAvisoDoEvento, antecedencia]);

  return {
    ligado,
    /** "1 dia antes", para o rótulo "Aviso ligado · 1 dia antes". */
    antecedencia,
    alternar,
  };
}
