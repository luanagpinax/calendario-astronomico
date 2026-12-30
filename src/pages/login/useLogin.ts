/**
 * ViewModel da tela de login.
 * Guarda o que a pessoa digitou, valida, chama o Model (authService) e
 * transforma erros em frases. A View (LoginPage.tsx) só desenha o que sai daqui.
 */
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useSessaoStore } from '@/hooks/useSessaoStore';
import { entrarComEmail, entrarComGoogle } from '@/services/auth/authService';
import { ErroDeLogin, type CodigoDeErroDeLogin } from '@/services/auth/tipos';

export interface ErrosDoLogin {
  email?: string;
  senha?: string;
  geral?: string;
}

const formatoDeEmail = /^\S+@\S+\.\S+$/;

/** Confere os campos antes de chamar o servidor. Sem erros, devolve {}. */
export function validarLogin(email: string, senha: string): ErrosDoLogin {
  const erros: ErrosDoLogin = {};
  if (!formatoDeEmail.test(email.trim())) erros.email = 'Digite um e-mail completo, como nome@exemplo.com.';
  if (!senha) erros.senha = 'Digite sua senha.';
  return erros;
}

const mensagens: Record<CodigoDeErroDeLogin, string> = {
  'credenciais-invalidas': 'E-mail ou senha não conferem. Confira e tente de novo.',
  'email-nao-confirmado': 'Falta confirmar o seu e-mail. Abra o link que mandamos para ele e tente de novo.',
  'sem-conexao': 'Sem conexão com a internet. Confira o sinal e tente de novo.',
  'nao-configurado': 'Este jeito de entrar ainda não está ligado nesta versão do app.',
  desconhecido: 'Não deu para entrar agora. Tente de novo em alguns instantes.',
};

export function mensagemDoErro(erro: unknown): string {
  return mensagens[erro instanceof ErroDeLogin ? erro.codigo : 'desconhecido'];
}

export function useLogin() {
  const router = useRouter();
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosDoLogin>({});

  // TanStack Query cuida do "enviando" e do erro de cada tentativa.
  const login = useMutation({
    mutationFn: (dados: { email: string; senha: string }) => entrarComEmail(dados.email, dados.senha),
    // Com o usuário no store, as rotas protegidas levam para Escolher local ou Início.
    onSuccess: definirUsuario,
    onError: (erro) => setErros({ geral: mensagemDoErro(erro) }),
  });

  const loginGoogle = useMutation({
    mutationFn: entrarComGoogle,
    onSuccess: definirUsuario,
    onError: (erro) => setErros({ geral: mensagemDoErro(erro) }),
  });

  function alterarEmail(valor: string) {
    setEmail(valor);
    if (erros.email || erros.geral) setErros((e) => ({ ...e, email: undefined, geral: undefined }));
  }

  function alterarSenha(valor: string) {
    setSenha(valor);
    if (erros.senha || erros.geral) setErros((e) => ({ ...e, senha: undefined, geral: undefined }));
  }

  function entrar() {
    const encontrados = validarLogin(email, senha);
    setErros(encontrados);
    if (Object.keys(encontrados).length === 0) login.mutate({ email: email.trim(), senha });
  }

  return {
    email,
    senha,
    erros,
    enviando: login.isPending,
    enviandoGoogle: loginGoogle.isPending,
    podeVoltar: router.canGoBack(),
    alterarEmail,
    alterarSenha,
    entrar,
    entrarComGoogle: () => {
      setErros({});
      loginGoogle.mutate();
    },
    irParaCriarConta: () => router.replace('/criar-conta'),
    voltar: () => router.back(),
  };
}
