import { useMutation } from '@tanstack/react-query';

import { entrarComGoogle } from '@/services/auth/authService';
import { mensagemDoErro } from '@/services/auth/mensagensDeErro';

import { useSessaoStore } from './useSessaoStore';

/**
 * "Continuar com o Google", usado por Boas-vindas, Entrar e Criar conta.
 * Se o e-mail do Google já tem conta com senha, o Supabase entra nessa mesma conta.
 */
export function useEntrarComGoogle(aoFalhar: (mensagem: string) => void) {
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);

  const google = useMutation({
    mutationFn: entrarComGoogle,
    // Com o usuário no store, as rotas protegidas levam para Escolher local ou Início.
    onSuccess: definirUsuario,
    onError: (erro) => {
      const mensagem = mensagemDoErro(erro);
      if (mensagem) aoFalhar(mensagem);
    },
  });

  return { entrandoComGoogle: google.isPending, entrarComGoogle: () => google.mutate() };
}
