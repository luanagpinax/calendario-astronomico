/**
 * ViewModel do Detalhe do evento: visibilidade, melhor horário no fuso do local,
 * o relógio do céu (que move o astro no Domo), os textos, a imagem com crédito
 * e o atalho "Avisar antes".
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAvisoDoEvento } from '@/hooks/useAvisoDoEvento';
import { useEventosDoLocal } from '@/hooks/useEventosDoLocal';
import { buscarEventoPorId, formatarHorario } from '@/services/astronomia';
import {
  estadoDeVisibilidade,
  exigeProtecao,
  horarioPrincipal,
  textoComoVer,
  textoNoSeuCeu,
} from '@/services/ceu/apresentacao';
import { cenaDoEvento, janelaDoRelogio } from '@/services/ceu/cena';
import { dataPorExtenso } from '@/services/ceu/datas';
import { imagemDoEvento } from '@/services/ceu/imagens';
import { descreverPosicao } from '@/services/ceu/posicaoNoCeu';
import { rotuloDoFuso } from '@/services/local/fuso';

/** O relógio anda de 5 em 5 minutos; pelo TalkBack, de 15 em 15. */
export const PASSO_DO_RELOGIO_MS = 5 * 60_000;
export const PASSO_ACESSIVEL_MS = 15 * 60_000;

/** Prende o instante dentro da janela e arredonda para o passo do relógio. */
export function ajustarInstante(instanteMs: number, inicio: Date, fim: Date): Date {
  const preso = Math.max(inicio.getTime(), Math.min(fim.getTime(), instanteMs));
  const arredondado = inicio.getTime() + Math.round((preso - inicio.getTime()) / PASSO_DO_RELOGIO_MS) * PASSO_DO_RELOGIO_MS;
  return new Date(Math.min(fim.getTime(), arredondado));
}

export function useDetalheEvento() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { local, eventos, carregando } = useEventosDoLocal();

  // Primeiro procura na lista já calculada; senão (aberto por um aviso), recalcula só este evento.
  const evento = useMemo(() => {
    if (!local || !id) return null;
    return eventos.find((e) => e.id === id) ?? (carregando ? null : buscarEventoPorId(id, local));
  }, [eventos, carregando, local, id]);

  const principal = evento ? horarioPrincipal(evento) : null;
  const janela = evento ? janelaDoRelogio(evento) : null;
  const [instante, setInstante] = useState<Date | null>(null);
  useEffect(() => setInstante(null), [id]);
  const escolhido = instante ?? principal?.instante ?? null;

  const aviso = useAvisoDoEvento(evento);
  const [avisoRapido, setAvisoRapido] = useState<string | null>(null);
  const fecharAvisoRapido = useCallback(() => setAvisoRapido(null), []);

  const tela = useMemo(() => {
    if (!evento || !local || !principal || !escolhido) return null;
    const cena = cenaDoEvento(evento, local, escolhido);
    const fuso = local.fuso;
    return {
      titulo: evento.titulo,
      data: dataPorExtenso(evento.instanteUtc, fuso),
      estado: estadoDeVisibilidade(evento),
      cena,
      horaPrincipal: formatarHorario(principal.instante, fuso),
      rotuloDaHora: `${principal.aproximado ? 'Aproximado. ' : ''}${principal.rotulo.charAt(0).toUpperCase()}${principal.rotulo.slice(1)}`,
      horaEscolhida: formatarHorario(escolhido, fuso),
      posicao: cena.astro.tipo === 'meteoros' ? null : descreverPosicao(cena.astro.posicao),
      coberturaDoSol: cena.astro.tipo === 'sol' ? Math.round(cena.astro.cobertura * 100) : null,
      noSeuCeu: textoNoSeuCeu(evento, local),
      comoVer: textoComoVer(evento),
      protecao: exigeProtecao(evento),
      imagem: imagemDoEvento(evento),
      fuso: rotuloDoFuso(fuso, evento.instanteUtc),
    };
  }, [evento, local, principal?.instante.getTime(), escolhido?.getTime()]);

  const relogio =
    janela && escolhido
      ? {
          fracao: (escolhido.getTime() - janela.inicio.getTime()) / (janela.fim.getTime() - janela.inicio.getTime()),
          inicio: local ? formatarHorario(janela.inicio, local.fuso) : '',
          fim: local ? formatarHorario(janela.fim, local.fuso) : '',
          mover: (fracao: number) => setInstante(ajustarInstante(janela.inicio.getTime() + fracao * (janela.fim.getTime() - janela.inicio.getTime()), janela.inicio, janela.fim)),
          avancar: (passos: number) => setInstante(ajustarInstante(escolhido.getTime() + passos * PASSO_ACESSIVEL_MS, janela.inicio, janela.fim)),
          voltarAoMelhor: () => setInstante(null),
          noMelhor: instante === null,
        }
      : null;

  return {
    carregando: carregando && !evento,
    naoEncontrado: !carregando && local !== null && evento === null,
    tela,
    relogio,
    avisoLigado: aviso.ligado,
    rotuloDoAviso: aviso.ligado
      ? `Aviso ligado · ${aviso.antecedencia}`
      : tela?.estado === 'nao-visivel'
        ? 'Avisar mesmo assim'
        : 'Avisar antes',
    alternarAviso: () => setAvisoRapido(aviso.alternar()),
    avisoRapido,
    fecharAvisoRapido,
    voltar: () => (router.canGoBack() ? router.back() : router.replace('/inicio')),
  };
}
