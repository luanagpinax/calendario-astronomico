/**
 * O que fica guardado no celular para uma conta, fora a sessão do Supabase:
 * o local escolhido e as escolhas de avisos (cópias no aparelho) e os avisos agendados.
 *
 * Ao sair ou excluir a conta, isso é apagado para que outra pessoa que entre
 * neste celular não veja o local nem receba os avisos de quem saiu.
 * Na conta (Supabase) nada muda ao sair: ao entrar de novo, o local volta de lá.
 */
import * as Notifications from 'expo-notifications';

import { esquecerAvisosNoAparelho } from '../avisos/preferenciasService';
import { esquecerLocalNoAparelho } from '../local/localService';

/** Apaga o local e as escolhas de avisos guardados no aparelho, e os avisos agendados. Nunca falha: o que der erro fica para trás. */
export async function apagarDadosDoAparelho(usuarioId: string): Promise<void> {
  await Promise.allSettled([
    esquecerLocalNoAparelho(usuarioId),
    esquecerAvisosNoAparelho(usuarioId),
    Notifications.cancelAllScheduledNotificationsAsync(),
  ]);
}
