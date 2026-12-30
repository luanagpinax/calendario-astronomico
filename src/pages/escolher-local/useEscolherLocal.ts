/**
 * ViewModel de Escolher local.
 * Cuida do GPS (com a explicação antes do pedido do Android), da busca de cidade
 * e de guardar o local. A View (EscolherLocalPage.tsx) só desenha o que sai daqui.
 */
import { useMutation } from '@tanstack/react-query';
import { usePathname, useRouter } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { AccessibilityInfo, Linking, Platform, ToastAndroid } from 'react-native';

import { useSessaoStore } from '@/hooks/useSessaoStore';
import { buscarCidades, minimoDeLetrasParaBuscar, nomeDaCidade } from '@/services/local/cidades';
import { nomeDoFuso, rotuloDoFuso } from '@/services/local/fuso';
import { localPeloGps, pedirPermissao, situacaoDaPermissao } from '@/services/local/gps';
import { salvarLocal } from '@/services/local/localService';
import {
  ErroDeLocalizacao,
  type Cidade,
  type CodigoDeErroDeLocalizacao,
  type LocalEscolhido,
} from '@/services/local/tipos';

/** O que a tela mostra agora. */
export type EtapaDoLocal = 'carregando' | 'formulario' | 'explicando-gps';

export interface AvisoDoGps {
  mensagem: string;
  /** Só quando a permissão foi bloqueada: leva às configurações do aparelho. */
  podeAbrirConfiguracoes: boolean;
}

const mensagens: Record<CodigoDeErroDeLocalizacao, string> = {
  'permissao-negada': 'Sem a localização, é só buscar sua cidade aqui embaixo.',
  'permissao-bloqueada':
    'A localização está bloqueada para o Estrelário. Libere nas configurações do aparelho ou busque sua cidade aqui embaixo.',
  'gps-desligado': 'A localização do aparelho está desligada. Ligue e tente de novo, ou busque sua cidade aqui embaixo.',
  demorou: 'O aparelho não achou sua posição a tempo. Tente de novo perto de uma janela ou busque sua cidade.',
  desconhecido: 'Não deu para usar a localização agora. Busque sua cidade aqui embaixo.',
};

export function avisoDoErro(erro: unknown): AvisoDoGps {
  const codigo = erro instanceof ErroDeLocalizacao ? erro.codigo : 'desconhecido';
  return { mensagem: mensagens[codigo], podeAbrirConfiguracoes: codigo === 'permissao-bloqueada' };
}

/** Linha da lista de resultados, já com os textos prontos. */
export interface ResultadoDaBusca {
  chave: string;
  nome: string;
  fuso: string;
  rotuloAcessivel: string;
  local: LocalEscolhido;
}

export function paraResultado(cidade: Cidade, agora: Date = new Date()): ResultadoDaBusca {
  const nome = nomeDaCidade(cidade);
  return {
    chave: `${cidade.nome}|${cidade.uf}`,
    nome,
    fuso: `Fuso ${rotuloDoFuso(cidade.fuso, agora)}`,
    rotuloAcessivel: `${nome}. Fuso de ${nomeDoFuso(cidade.fuso)}`,
    local: { nome, latitude: cidade.latitude, longitude: cidade.longitude, fuso: cidade.fuso },
  };
}

function avisar(texto: string) {
  if (Platform.OS === 'android') ToastAndroid.show(texto, ToastAndroid.SHORT);
  AccessibilityInfo.announceForAccessibility(texto);
}

export function useEscolherLocal() {
  const router = useRouter();
  const trocando = usePathname() === '/trocar-local';
  const usuarioId = useSessaoStore((s) => s.usuario?.id);
  const localConferido = useSessaoStore((s) => s.localConferido);
  const definirLocal = useSessaoStore((s) => s.definirLocal);

  const [explicandoGps, setExplicandoGps] = useState(false);
  const [aviso, setAviso] = useState<AvisoDoGps | null>(null);
  const [busca, setBusca] = useState('');
  /** Muda para levar o foco ao campo de busca (depois de um não ao GPS). */
  const [pedidoDeFoco, setPedidoDeFoco] = useState(0);

  const buscaAdiada = useDeferredValue(busca);
  const resultados = useMemo(() => buscarCidades(buscaAdiada).map((c) => paraResultado(c)), [buscaAdiada]);
  const buscou = buscaAdiada.trim().length >= minimoDeLetrasParaBuscar;

  // Guardar o local: no aparelho na hora e na conta quando houver internet.
  const salvar = useMutation({
    mutationFn: async (local: LocalEscolhido) => {
      if (usuarioId) await salvarLocal(usuarioId, local).catch(() => undefined);
      return local;
    },
    onSuccess: (local) => {
      definirLocal(local);
      avisar(trocando ? `Agora o domo mostra o céu de ${local.nome}.` : `Projetando o céu de ${local.nome}.`);
      // Na primeira escolha, as rotas protegidas levam ao Início sozinhas.
      if (trocando) router.back();
    },
  });

  // GPS: a permissão já foi dada antes de chegar aqui.
  const localizar = useMutation({
    mutationFn: localPeloGps,
    onSuccess: (local) => salvar.mutate(local),
    onError: (erro) => mostrarErro(erro),
  });

  function mostrarErro(erro: unknown) {
    const novo = avisoDoErro(erro);
    setAviso(novo);
    AccessibilityInfo.announceForAccessibility(novo.mensagem);
    setPedidoDeFoco((n) => n + 1);
  }

  async function usarLocalizacao() {
    setAviso(null);
    try {
      const situacao = await situacaoDaPermissao();
      if (situacao === 'concedida') localizar.mutate();
      else if (situacao === 'perguntar') setExplicandoGps(true);
      else mostrarErro(new ErroDeLocalizacao('permissao-bloqueada'));
    } catch (erro) {
      mostrarErro(erro);
    }
  }

  async function continuarComGps() {
    setExplicandoGps(false);
    try {
      await pedirPermissao();
      localizar.mutate();
    } catch (erro) {
      mostrarErro(erro);
    }
  }

  function preferirBuscar() {
    setExplicandoGps(false);
    setPedidoDeFoco((n) => n + 1);
  }

  function alterarBusca(texto: string) {
    setBusca(texto);
    if (aviso) setAviso(null);
  }

  const etapa: EtapaDoLocal = !localConferido && !trocando ? 'carregando' : explicandoGps ? 'explicando-gps' : 'formulario';
  const ocupado = localizar.isPending || salvar.isPending;

  return {
    etapa,
    trocando,
    busca,
    buscou,
    resultados,
    aviso,
    pedidoDeFoco,
    localizando: localizar.isPending,
    salvando: salvar.isPending,
    ocupado,
    usarLocalizacao,
    continuarComGps,
    preferirBuscar,
    alterarBusca,
    escolher: (resultado: ResultadoDaBusca) => !ocupado && salvar.mutate(resultado.local),
    abrirConfiguracoes: () => Linking.openSettings(),
    voltar: () => router.back(),
  };
}
