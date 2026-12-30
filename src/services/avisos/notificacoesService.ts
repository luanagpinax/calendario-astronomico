/**
 * Model das notificações no aparelho (expo-notifications).
 *
 * Em linguagem simples: os avisos não vêm de um servidor. O próprio celular
 * guarda um "despertador" para cada aviso e mostra a notificação na hora
 * certa, mesmo com o app fechado e sem internet. Este arquivo:
 * - pergunta e lê a permissão de notificações do Android;
 * - cria o canal "Avisos de eventos" (o Android exige um canal por tipo de notificação);
 * - troca os avisos agendados pela lista nova sempre que algo muda.
 */
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import { cores } from '@/theme';

import type { AvisoPlanejado, SituacaoDaPermissao } from './tipos';

/** Canal do Android: aparece nas configurações do aparelho com este nome. */
export const canalDosAvisos = 'avisos-de-eventos';

/** Prefixo dos identificadores, para não mexer em notificações que não são avisos. */
const prefixo = 'aviso:';

/** Dado que vai dentro da notificação e volta quando a pessoa toca nela. */
export interface DadosDoAviso extends Record<string, unknown> {
  eventoId: string;
}

let preparado = false;

/** Configura como as notificações aparecem com o app aberto e cria o canal. Pode ser chamado mais de uma vez. */
export async function prepararNotificacoes(): Promise<void> {
  if (preparado) return;
  preparado = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(canalDosAvisos, {
      name: 'Avisos de eventos',
      description: 'Chegam antes de cada evento do céu que você marcou.',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: cores.violeta,
    });
  }
}

/** Situação atual da permissão, sem perguntar nada. */
export async function lerPermissao(): Promise<SituacaoDaPermissao> {
  try {
    const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (granted) return 'permitida';
    return canAskAgain ? 'perguntar' : 'bloqueada';
  } catch {
    return 'perguntar';
  }
}

/**
 * Mostra o pedido de permissão do Android. Só chamar depois da tela que explica
 * por que o app quer mandar notificações (pages/permitir-avisos).
 */
export async function pedirPermissao(): Promise<SituacaoDaPermissao> {
  try {
    await prepararNotificacoes();
    const { granted, canAskAgain } = await Notifications.requestPermissionsAsync();
    if (granted) return 'permitida';
    return canAskAgain ? 'perguntar' : 'bloqueada';
  } catch {
    return 'perguntar';
  }
}

/** Abre a página do Estrelário nas configurações do Android, onde a pessoa liga as notificações. */
export async function abrirConfiguracoesDoAparelho(): Promise<void> {
  await Linking.openSettings();
}

/** Identificador estável de cada aviso: agendar o mesmo evento de novo substitui o anterior. */
export function identificadorDoAviso(eventoId: string): string {
  return `${prefixo}${eventoId}`;
}

/** Cancela todos os avisos agendados por este app (ao sair da conta, por exemplo). */
export async function cancelarAvisos(): Promise<void> {
  const agendados = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    agendados
      .filter((n) => n.identifier.startsWith(prefixo))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/**
 * Troca os avisos agendados pela lista nova. Os que saíram da lista são
 * cancelados; os outros são agendados de novo com o horário e o texto atuais.
 */
export async function reagendarAvisos(avisos: readonly AvisoPlanejado[]): Promise<void> {
  await prepararNotificacoes();
  await cancelarAvisos();
  for (const aviso of avisos) {
    await Notifications.scheduleNotificationAsync({
      identifier: identificadorDoAviso(aviso.eventoId),
      content: {
        title: aviso.titulo,
        body: aviso.corpo,
        data: { eventoId: aviso.eventoId } satisfies DadosDoAviso,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: aviso.tocaEm,
        channelId: canalDosAvisos,
      },
    });
  }
}

/** Lê o evento de dentro de uma notificação tocada. null se não for um aviso. */
export function eventoDaNotificacao(resposta: Notifications.NotificationResponse | null | undefined): string | null {
  const dados = resposta?.notification.request.content.data as Partial<DadosDoAviso> | undefined;
  return typeof dados?.eventoId === 'string' ? dados.eventoId : null;
}
