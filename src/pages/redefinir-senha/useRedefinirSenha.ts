/**
 * ViewModel de Senha nova. A pessoa chega aqui pelo link do e-mail, já logada
 * por ele. Depois de salvar, as rotas protegidas seguem para o app.
 */
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useSessaoStore } from '@/hooks/useSessaoStore';
import { definirNovaSenha, sair } from '@/services/auth/authService';
import { mensagemDoErro, mensagensDosCampos } from '@/services/auth/mensagensDeErro';
import { senhaValida } from '@/services/auth/regras';
import { ErroDeLogin } from '@/services/auth/tipos';

export interface ErrosDeRedefinirSenha {
  senha?: string;
  geral?: string;
}

export function validarNovaSenha(senha: string): ErrosDeRedefinirSenha {
  return senhaValida(senha) ? {} : { senha: mensagensDosCampos.senhaCurta };
}

export function errosDoServidor(erro: unknown): ErrosDeRedefinirSenha {
  const codigo = erro instanceof ErroDeLogin ? erro.codigo : 'desconhecido';
  if (codigo === 'senha-fraca' || codigo === 'mesma-senha') return { senha: mensagemDoErro(erro) };
  return { geral: mensagemDoErro(erro, { desconhecido: 'Não deu para salvar a senha agora. Tente de novo em alguns instantes.' }) };
}

export function useRedefinirSenha() {
  const router = useRouter();
  const definirRedefinindoSenha = useSessaoStore((s) => s.definirRedefinindoSenha);
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosDeRedefinirSenha>({});

  const troca = useMutation({
    mutationFn: (nova: string) => definirNovaSenha(nova),
    onSuccess: () => {
      definirRedefinindoSenha(false);
      router.replace('/');
    },
    onError: (erro) => setErros(errosDoServidor(erro)),
  });

  const saida = useMutation({
    mutationFn: sair,
    onSettled: () => {
      definirUsuario(null);
      router.replace('/entrar');
    },
  });

  function salvar() {
    const encontrados = validarNovaSenha(senha);
    setErros(encontrados);
    if (Object.keys(encontrados).length === 0) troca.mutate(senha);
  }

  return {
    senha,
    erros,
    salvando: troca.isPending,
    saindo: saida.isPending,
    alterarSenha: (valor: string) => {
      setSenha(valor);
      if (erros.senha || erros.geral) setErros({});
    },
    salvar,
    /** Desiste da senha nova: sai da conta e volta para Entrar. */
    voltarParaEntrar: () => saida.mutate(),
  };
}
