/**
 * Os eventos que podem ganhar aviso: deste ano e do próximo, no local escolhido.
 * O próximo ano entra porque um aviso de "1 semana antes" no fim de dezembro
 * já fala de janeiro. Os cálculos são os mesmos das outras telas (cache do TanStack Query).
 */
import { useMemo } from 'react';

import { paraEventoDeAviso, type EventoParaAviso } from '@/services/avisos';

import { useEventosAstronomicos } from './useEventosAstronomicos';
import { useSessaoStore } from './useSessaoStore';

export function useEventosParaAvisos(agora: Date = new Date()): { eventos: EventoParaAviso[]; carregando: boolean } {
  const local = useSessaoStore((s) => s.local);
  const ano = agora.getUTCFullYear();
  const desteAno = useEventosAstronomicos(local, ano);
  const doProximo = useEventosAstronomicos(local, ano + 1);

  const eventos = useMemo(
    () => [...(desteAno.data ?? []), ...(doProximo.data ?? [])].map(paraEventoDeAviso),
    [desteAno.data, doProximo.data],
  );

  return { eventos, carregando: desteAno.isPending || doProximo.isPending };
}
