/**
 * ViewModel de Ajustes: o local, a conta, Sair e Excluir conta.
 * A View (AjustesPage.tsx) só desenha o que sai daqui.
 *
 * Sair e Excluir conta pedem confirmação numa folha. Nos dois casos o local
 * guardado no celular e os avisos agendados são apagados (dadosNoAparelho.ts);
 * a sessão termina e as rotas protegidas levam de volta à abertura.
 */
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, Platform, ToastAndroid } from 'react-native';

import { useSessaoStore } from '@/hooks/useSessaoStore';
import { excluirConta, sair } from '@/services/auth/authService';
import { apagarDadosDoAparelho } from '@/services/auth/dadosNoAparelho';
import { mensagemDoErro } from '@/services/auth/mensagensDeErro';
import type { FormaDeEntrar } from '@/services/auth/tipos';
import { rotuloDoFuso } from '@/services/local/fuso';

export type FolhaDeAjustes = 'sair' | 'excluir' | null;

/** "Google", "E-mail e senha" ou os dois. null quando o Supabase não disse (a linha some). */
export function textoDaFormaDeEntrar(formas: FormaDeEntrar[] | undefined): string | null {
  if (!formas?.length) return null;
  const temGoogle = formas.includes('google');
  const temEmail = formas.includes('email');
  if (temGoogle && temEmail) return 'Google e e-mail e senha';
  return temGoogle ? 'Google' : 'E-mail e senha';
}

/** Texto da folha de Excluir conta. Quem entra com o Google fica sabendo que a conta do Google não muda. */
export function textoDaExclusao(formas: FormaDeEntrar[] | undefined): string {
  const base = 'Isso apaga sua conta, seu céu salvo e todos os seus avisos. Não dá para desfazer.';
  return formas?.includes('google') ? `${base} Sua conta do Google continua igual.` : base;
}

/** Frases de erro de Excluir conta (o código vem do authService). */
export function mensagemDoErroAoExcluir(erro: unknown): string {
  return (
    mensagemDoErro(erro, {
      'link-vencido': 'Sua sessão venceu. Saia da conta, entre de novo e tente excluir outra vez.',
      // Só acontece se o app estiver sem o endereço do Supabase no .env.
      'nao-configurado': 'O app não conseguiu falar com o servidor, então nada foi apagado. Tente de novo mais tarde.',
      'muitas-tentativas': 'Foram muitas tentativas seguidas. Espere um minuto e tente de novo.',
      desconhecido: 'Não deu para excluir a conta agora. Nada foi apagado. Tente de novo em alguns instantes.',
    }) ?? 'Não deu para excluir a conta agora. Nada foi apagado. Tente de novo em alguns instantes.'
  );
}

function avisar(texto: string) {
  if (Platform.OS === 'android') ToastAndroid.show(texto, ToastAndroid.LONG);
  AccessibilityInfo.announceForAccessibility(texto);
}

export function useAjustes() {
  const router = useRouter();
  const usuario = useSessaoStore((s) => s.usuario);
  const local = useSessaoStore((s) => s.local);
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const [folha, setFolha] = useState<FolhaDeAjustes>(null);

  const terminarSessao = () => {
    setFolha(null);
    definirUsuario(null);
  };

  const saida = useMutation({
    mutationFn: async () => {
      if (usuario) await apagarDadosDoAparelho(usuario.id);
      await sair();
    },
    // Mesmo se o servidor não responder, a pessoa sai deste celular.
    onSettled: terminarSessao,
  });

  const exclusao = useMutation({
    mutationFn: async () => {
      await excluirConta();
      // Só depois que o servidor apagou: se a exclusão falhar, nada muda no celular.
      if (usuario) await apagarDadosDoAparelho(usuario.id);
    },
    onSuccess: () => {
      terminarSessao();
      avisar('Conta excluída. Até a próxima sessão.');
    },
  });

  const ocupada = saida.isPending || exclusao.isPending;

  return {
    nome: usuario?.nome || 'Você',
    email: usuario?.email ?? '',
    formaDeEntrar: textoDaFormaDeEntrar(usuario?.formasDeEntrar),
    entraComGoogle: usuario?.formasDeEntrar?.includes('google') ?? false,
    local: local?.nome ?? 'Nenhum local escolhido',
    fuso: local ? `${rotuloDoFuso(local.fuso)}, pelo local` : null,

    trocarLocal: () => router.push('/trocar-local'),

    folha,
    abrirSair: () => setFolha('sair'),
    abrirExcluir: () => {
      exclusao.reset();
      setFolha('excluir');
    },
    fecharFolha: () => {
      if (!ocupada) setFolha(null);
    },
    ocupada,

    saindo: saida.isPending,
    sair: () => saida.mutate(),

    textoDaExclusao: textoDaExclusao(usuario?.formasDeEntrar),
    excluindo: exclusao.isPending,
    erroAoExcluir: exclusao.isError ? mensagemDoErroAoExcluir(exclusao.error) : undefined,
    excluir: () => exclusao.mutate(),
  };
}
