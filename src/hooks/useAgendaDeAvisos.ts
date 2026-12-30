/**
 * Mantém as notificações do aparelho em dia. Montado uma vez, no layout raiz.
 *
 * Reagenda quando muda qualquer coisa que mexe nos avisos: preferências,
 * escolhas por evento, local (fuso e visibilidade), eventos calculados ou a
 * permissão. Ao sair da conta, cancela tudo. Ao tocar numa notificação, abre
 * o Detalhe do evento.
 */
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';

import { planejarAvisos } from '@/services/avisos';
import {
  cancelarAvisos,
  eventoDaNotificacao,
  prepararNotificacoes,
  reagendarAvisos,
} from '@/services/avisos/notificacoesService';
import { esquecerAvisosNoAparelho } from '@/services/avisos/preferenciasService';

import { useEventosParaAvisos } from './useEventosParaAvisos';
import { usePermissaoDeAvisos } from './usePermissaoDeAvisos';
import { usePreferenciasDeAvisos } from './usePreferenciasDeAvisos';
import { useSessaoStore } from './useSessaoStore';

export function useAgendaDeAvisos(): void {
  const router = useRouter();
  const usuarioId = useSessaoStore((s) => s.usuario?.id);
  const fuso = useSessaoStore((s) => s.local?.fuso);
  const { permissao } = usePermissaoDeAvisos();
  const { preferencias, escolhas, carregando } = usePreferenciasDeAvisos();
  const { eventos, carregando: calculando } = useEventosParaAvisos();
  const ultimaAgenda = useRef<string | null>(null);
  const ultimoUsuario = useRef<string | undefined>(undefined);

  useEffect(() => {
    prepararNotificacoes().catch(() => undefined);
  }, []);

  // Saiu da conta (ou trocou de conta): nenhum aviso da conta anterior continua tocando.
  useEffect(() => {
    const anterior = ultimoUsuario.current;
    ultimoUsuario.current = usuarioId;
    if (anterior && anterior !== usuarioId) {
      ultimaAgenda.current = null;
      cancelarAvisos().catch(() => undefined);
      esquecerAvisosNoAparelho(anterior).catch(() => undefined);
    }
  }, [usuarioId]);

  useEffect(() => {
    if (!usuarioId || !fuso || permissao !== 'permitida' || carregando || calculando) return;
    const avisos = planejarAvisos({ eventos, preferencias, escolhas, fuso, agora: new Date() });
    const assinatura = JSON.stringify(avisos);
    if (assinatura === ultimaAgenda.current) return;
    ultimaAgenda.current = assinatura;
    reagendarAvisos(avisos).catch(() => {
      // Tenta de novo na próxima mudança.
      ultimaAgenda.current = null;
    });
  }, [usuarioId, fuso, permissao, carregando, calculando, eventos, preferencias, escolhas]);

  // Tocou num aviso: abre o evento. Só com conta e local; senão as rotas protegidas mandam para o login.
  const resposta = Notifications.useLastNotificationResponse();
  const respostaAtendida = useRef<string | null>(null);
  useEffect(() => {
    const eventoId = eventoDaNotificacao(resposta);
    if (!eventoId || !usuarioId || !fuso) return;
    const chave = resposta!.notification.request.identifier + resposta!.notification.date;
    if (respostaAtendida.current === chave) return;
    respostaAtendida.current = chave;
    router.push({ pathname: '/evento/[id]', params: { id: eventoId } });
  }, [resposta, usuarioId, fuso, router]);
}
