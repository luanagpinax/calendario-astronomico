/**
 * ViewModel da aba Avisos: sessões marcadas, "Quando avisar" e "Avisar sozinho".
 * Referência: protótipo Planetário, tela "Seus avisos".
 */
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { useAvisosStore } from '@/hooks/useAvisosStore';
import { useEventosParaAvisos } from '@/hooks/useEventosParaAvisos';
import { usePermissaoDeAvisos } from '@/hooks/usePermissaoDeAvisos';
import { usePreferenciasDeAvisos } from '@/hooks/usePreferenciasDeAvisos';
import { useSessaoStore } from '@/hooks/useSessaoStore';
import {
  antecedencias,
  eventosComAviso,
  horaNoFuso,
  rotuloDaAntecedencia,
  rotuloDoTipo,
  tiposDeEvento,
  type EventoParaAviso,
} from '@/services/avisos';
import { formatarNoFuso, rotuloDoFuso } from '@/services/local/fuso';

/** Quantas sessões aparecem antes de "Mostrar todas". */
export const sessoesVisiveisDeInicio = 6;

export interface LinhaDeSessao {
  id: string;
  titulo: string;
  /** Dia no círculo da data: "06". */
  dia: string;
  /** Mês no círculo da data: "FEV". */
  mes: string;
  /** "sáb · Melhor 12:59". */
  quando: string;
  /** Frase completa para o leitor de tela. */
  descricao: string;
}

/** Converte um evento numa linha da lista, no fuso do local. */
export function linhaDaSessao(evento: EventoParaAviso, fuso: string): LinhaDeSessao {
  const dia = formatarNoFuso(evento.quando, fuso, { day: '2-digit' });
  const mes = formatarNoFuso(evento.quando, fuso, { month: 'short' }).replace('.', '').toUpperCase();
  const semana = formatarNoFuso(evento.quando, fuso, { weekday: 'short' }).replace('.', '');
  const hora = horaNoFuso(evento.quando, fuso);
  const quando = evento.visivel ? `${semana} · Melhor ${hora}` : `${semana} · ${hora} · Não dá para ver daqui`;
  const dataPorExtenso = formatarNoFuso(evento.quando, fuso, { weekday: 'long', day: 'numeric', month: 'long' });
  return {
    id: evento.id,
    titulo: evento.titulo,
    dia,
    mes,
    quando,
    descricao: `${evento.titulo}, ${dataPorExtenso}, ${evento.visivel ? 'melhor horário' : 'não dá para ver daqui,'} ${hora}. Aviso ligado.`,
  };
}

export function useAvisos() {
  const router = useRouter();
  const local = useSessaoStore((s) => s.local);
  const fuso = local?.fuso ?? 'UTC';
  const { permissao, abrirConfiguracoes } = usePermissaoDeAvisos();
  const { preferencias, escolhas, carregando, definirAntecedencia, definirTipo } = usePreferenciasDeAvisos();
  const { eventos, carregando: calculando } = useEventosParaAvisos();
  const abrirPedidoDePermissao = useAvisosStore((s) => s.abrirPedidoDePermissao);
  const [mostrandoTodas, setMostrandoTodas] = useState(false);

  const sessoes = useMemo(
    () => eventosComAviso(eventos, preferencias, escolhas, new Date()).map((e) => linhaDaSessao(e, fuso)),
    [eventos, preferencias, escolhas, fuso],
  );

  return {
    carregando: carregando || calculando,
    /** Notificações negadas de vez: nenhum aviso chega até ligar nas configurações. */
    notificacoesBloqueadas: permissao === 'bloqueada',
    /** Ainda não pediu (ou a pessoa tocou em "Agora não") e há sessões marcadas. */
    faltaPermitir: permissao === 'perguntar' && sessoes.length > 0,
    sessoes: mostrandoTodas ? sessoes : sessoes.slice(0, sessoesVisiveisDeInicio),
    totalDeSessoes: sessoes.length,
    podeMostrarTodas: !mostrandoTodas && sessoes.length > sessoesVisiveisDeInicio,
    mostrarTodas: () => setMostrandoTodas(true),
    opcoesDeAntecedencia: antecedencias.map((id) => ({
      id,
      rotulo: rotuloDaAntecedencia[id],
      escolhida: preferencias.antecedencia === id,
    })),
    tipos: tiposDeEvento.map((id) => ({ id, rotulo: rotuloDoTipo[id], ligado: preferencias.tipos[id] })),
    rotuloDoFuso: local ? rotuloDoFuso(local.fuso) : null,
    definirAntecedencia,
    definirTipo,
    abrirEvento: (id: string) => router.push({ pathname: '/evento/[id]', params: { id } }),
    verProximaSessao: () => router.navigate('/inicio'),
    permitirNotificacoes: () => abrirPedidoDePermissao(),
    abrirConfiguracoes,
  };
}
