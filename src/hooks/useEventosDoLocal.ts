/**
 * Os eventos do céu que as telas mostram, no local escolhido: este ano e o
 * próximo (no fim de dezembro, o que vem pela frente já é do ano seguinte).
 * Chuvas de meteoros fracas (fora das dez principais do ano) ficam de fora,
 * como sugere o motor de eventos.
 */
import { useMemo } from 'react';

import { useEventosAstronomicos } from '@/hooks/useEventosAstronomicos';
import { useSessaoStore } from '@/hooks/useSessaoStore';
import type { EventoAstronomico } from '@/services/astronomia';

export function eventoQueAparece(evento: EventoAstronomico): boolean {
  return evento.tipo !== 'chuva-de-meteoros' || evento.chuva.principal;
}

export function useEventosDoLocal(agora: Date = new Date()) {
  const local = useSessaoStore((s) => s.local);
  const ano = agora.getUTCFullYear();
  const desteAno = useEventosAstronomicos(local, ano);
  const doProximo = useEventosAstronomicos(local, ano + 1);

  const eventos = useMemo(
    () => [...(desteAno.data ?? []), ...(doProximo.data ?? [])].filter(eventoQueAparece),
    [desteAno.data, doProximo.data],
  );

  return {
    local,
    eventos,
    carregando: desteAno.isLoading || doProximo.isLoading,
    erro: desteAno.isError || doProximo.isError,
    tentarDeNovo: () => {
      desteAno.refetch();
      doProximo.refetch();
    },
  };
}
