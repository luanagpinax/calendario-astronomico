/**
 * Adaptador: transforma um evento do motor (services/astronomia) no pouco
 * que os avisos precisam. Se o motor mudar por dentro, só este arquivo muda.
 */
import type { EventoAstronomico } from '../astronomia';
import type { EventoParaAviso } from './tipos';

export function paraEventoDeAviso(evento: EventoAstronomico): EventoParaAviso {
  return {
    id: evento.id,
    categoria: evento.categoria,
    titulo: evento.titulo,
    // O aviso antecede o melhor horário no local; sem ele (não visível), o horário principal.
    quando: evento.visibilidade.melhorHorarioUtc ?? evento.instanteUtc,
    visivel: evento.visibilidade.visivel,
  };
}
