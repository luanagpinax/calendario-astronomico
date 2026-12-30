/**
 * Eventos astronômicos de um ano no local escolhido, para os ViewModels de
 * Início, Calendário, Avisos e Detalhe do evento.
 *
 * O cálculo roda no próprio aparelho (sem internet). O TanStack Query guarda
 * o resultado, então trocar de aba não recalcula; só mudar de local ou de ano.
 */
import { useQuery } from '@tanstack/react-query';

import { eventosDoAno, type EventoAstronomico, type LocalDeObservacao } from '@/services/astronomia';

export function useEventosAstronomicos(local: LocalDeObservacao | null, ano: number) {
  return useQuery<EventoAstronomico[]>({
    queryKey: ['eventos-astronomicos', local?.latitude, local?.longitude, local?.fuso, ano],
    // Espera um quadro antes de calcular, para a tela mostrar "carregando" primeiro.
    queryFn: () => new Promise((resolve) => setTimeout(() => resolve(eventosDoAno(local!, ano)), 0)),
    enabled: local !== null,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
