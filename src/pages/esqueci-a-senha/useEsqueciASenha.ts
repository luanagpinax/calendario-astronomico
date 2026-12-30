/**
 * ViewModel de Esqueci a senha (folha sobre Entrar).
 * Pede o link de senha nova. A resposta é sempre a mesma, tenha o e-mail
 * conta ou não, para ninguém usar o app para descobrir quem tem conta.
 */
import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { pedirNovaSenha } from '@/services/auth/authService';
import { mensagemDoErro, mensagensDosCampos } from '@/services/auth/mensagensDeErro';
import { emailValido } from '@/services/auth/regras';

export interface ErrosDeEsqueciASenha {
  email?: string;
  geral?: string;
}

export function validarEsqueciASenha(email: string): ErrosDeEsqueciASenha {
  return emailValido(email) ? {} : { email: mensagensDosCampos.emailIncompleto };
}

export function useEsqueciASenha() {
  const router = useRouter();
  const parametros = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(parametros.email ?? '');
  const [erros, setErros] = useState<ErrosDeEsqueciASenha>({});

  const pedido = useMutation({
    mutationFn: (destino: string) => pedirNovaSenha(destino),
    onError: (erro) =>
      setErros({ geral: mensagemDoErro(erro, { desconhecido: 'Não deu para mandar o link agora. Tente de novo em alguns instantes.' }) }),
  });

  function enviar() {
    const encontrados = validarEsqueciASenha(email);
    setErros(encontrados);
    if (Object.keys(encontrados).length === 0) pedido.mutate(email.trim());
  }

  return {
    email,
    erros,
    enviando: pedido.isPending,
    enviado: pedido.isSuccess,
    alterarEmail: (valor: string) => {
      setEmail(valor);
      if (erros.email || erros.geral) setErros({});
    },
    enviar,
    fechar: () => router.back(),
  };
}
