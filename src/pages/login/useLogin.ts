/**
 * ViewModel da tela de login.
 * Guarda o que a pessoa digitou, valida, chama o Model (authService) e
 * transforma erros em frases. A View (LoginPage.tsx) só desenha o que sai daqui.
 */
import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { useEntrarComGoogle } from '@/hooks/useEntrarComGoogle';
import { useSessaoStore } from '@/hooks/useSessaoStore';
import { entrarComEmail } from '@/services/auth/authService';
import { mensagemDoErro, mensagensDeErro, mensagensDosCampos } from '@/services/auth/mensagensDeErro';
import { emailValido } from '@/services/auth/regras';

export interface ErrosDoLogin {
  email?: string;
  senha?: string;
  geral?: string;
}

/** Confere os campos antes de chamar o servidor. Sem erros, devolve {}. */
export function validarLogin(email: string, senha: string): ErrosDoLogin {
  const erros: ErrosDoLogin = {};
  if (!emailValido(email)) erros.email = mensagensDosCampos.emailIncompleto;
  if (!senha) erros.senha = 'Digite sua senha.';
  return erros;
}

/** Aviso que chega de outra tela, como um link de senha nova que venceu. */
function avisoInicial(aviso: string | undefined): string | undefined {
  if (aviso === 'link-vencido') return mensagensDeErro['link-vencido'];
  if (aviso === 'link-com-erro') return 'Não deu para abrir esse link. Peça um novo e tente de novo.';
  return undefined;
}

export function useLogin() {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ email?: string; aviso?: string }>();
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const [email, setEmail] = useState(parametros.email ?? '');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosDoLogin>(() => ({ geral: avisoInicial(parametros.aviso) }));

  // TanStack Query cuida do "enviando" e do erro de cada tentativa.
  const login = useMutation({
    mutationFn: (dados: { email: string; senha: string }) => entrarComEmail(dados.email, dados.senha),
    // Com o usuário no store, as rotas protegidas levam para Escolher local ou Início.
    onSuccess: definirUsuario,
    onError: (erro) => setErros({ geral: mensagemDoErro(erro) }),
  });

  const google = useEntrarComGoogle((geral) => setErros({ geral }));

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
    enviandoGoogle: google.entrandoComGoogle,
    podeVoltar: router.canGoBack(),
    alterarEmail,
    alterarSenha,
    entrar,
    entrarComGoogle: () => {
      setErros({});
      google.entrarComGoogle();
    },
    // Leva o e-mail digitado para a folha, para a pessoa não digitar de novo.
    esqueciASenha: () => router.push({ pathname: '/esqueci-a-senha', params: { email: email.trim() } }),
    irParaCriarConta: () => router.replace('/criar-conta'),
    voltar: () => router.back(),
  };
}
