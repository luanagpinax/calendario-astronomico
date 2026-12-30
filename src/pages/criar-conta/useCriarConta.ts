/**
 * ViewModel de Criar conta. Valida, cria a conta pelo authService e, quando
 * o Supabase pede confirmação, troca a tela para "Confira seu e-mail".
 */
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useEntrarComGoogle } from '@/hooks/useEntrarComGoogle';
import { useSessaoStore } from '@/hooks/useSessaoStore';
import { criarConta, reenviarConfirmacao } from '@/services/auth/authService';
import { mensagemDoErro, mensagensDosCampos } from '@/services/auth/mensagensDeErro';
import { emailValido, senhaValida } from '@/services/auth/regras';
import { ErroDeLogin } from '@/services/auth/tipos';

export interface ErrosDeCriarConta {
  nome?: string;
  email?: string;
  senha?: string;
  geral?: string;
}

/** Confere os campos antes de chamar o servidor. Sem erros, devolve {}. */
export function validarCriarConta(nome: string, email: string, senha: string): ErrosDeCriarConta {
  const erros: ErrosDeCriarConta = {};
  if (!nome.trim()) erros.nome = 'Diga como podemos te chamar.';
  if (!emailValido(email)) erros.email = mensagensDosCampos.emailIncompleto;
  if (!senhaValida(senha)) erros.senha = mensagensDosCampos.senhaCurta;
  return erros;
}

/** Põe o erro do servidor no campo certo; o resto vai para a caixa de erro. */
export function errosDoServidor(erro: unknown): ErrosDeCriarConta {
  const codigo = erro instanceof ErroDeLogin ? erro.codigo : 'desconhecido';
  if (codigo === 'email-ja-cadastrado') return { email: mensagemDoErro(erro) };
  if (codigo === 'senha-fraca') return { senha: mensagemDoErro(erro) };
  return { geral: mensagemDoErro(erro, { desconhecido: 'Não deu para criar a conta agora. Tente de novo em alguns instantes.' }) };
}

export function useCriarConta() {
  const router = useRouter();
  const definirUsuario = useSessaoStore((s) => s.definirUsuario);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosDeCriarConta>({});
  /** E-mail para onde foi o link de confirmação. Preenchido, a tela mostra "Confira seu e-mail". */
  const [emailParaConfirmar, setEmailParaConfirmar] = useState<string | null>(null);

  const criacao = useMutation({
    mutationFn: (dados: { nome: string; email: string; senha: string }) => criarConta(dados.nome, dados.email, dados.senha),
    onSuccess: (conta, dados) => {
      // Sem confirmação de e-mail no Supabase, a pessoa já entra direto.
      if (conta.usuario) definirUsuario(conta.usuario);
      else setEmailParaConfirmar(dados.email);
    },
    onError: (erro) => setErros(errosDoServidor(erro)),
  });

  const reenvio = useMutation({
    mutationFn: (destino: string) => reenviarConfirmacao(destino),
  });

  const google = useEntrarComGoogle((geral) => setErros({ geral }));

  function limpar(campo: keyof ErrosDeCriarConta) {
    if (erros[campo] || erros.geral) setErros((e) => ({ ...e, [campo]: undefined, geral: undefined }));
  }

  function criar() {
    const encontrados = validarCriarConta(nome, email, senha);
    setErros(encontrados);
    if (Object.keys(encontrados).length === 0) {
      criacao.mutate({ nome: nome.trim(), email: email.trim(), senha });
    }
  }

  return {
    nome,
    email,
    senha,
    erros,
    enviando: criacao.isPending,
    enviandoGoogle: google.entrandoComGoogle,
    podeVoltar: router.canGoBack(),
    emailParaConfirmar,
    reenviando: reenvio.isPending,
    reenviado: reenvio.isSuccess,
    erroDoReenvio: reenvio.isError ? mensagemDoErro(reenvio.error) : undefined,
    alterarNome: (valor: string) => {
      setNome(valor);
      limpar('nome');
    },
    alterarEmail: (valor: string) => {
      setEmail(valor);
      limpar('email');
    },
    alterarSenha: (valor: string) => {
      setSenha(valor);
      limpar('senha');
    },
    criar,
    entrarComGoogle: () => {
      setErros({});
      google.entrarComGoogle();
    },
    reenviarLink: () => emailParaConfirmar && reenvio.mutate(emailParaConfirmar),
    irParaEntrar: () =>
      router.replace({ pathname: '/entrar', params: emailParaConfirmar ? { email: emailParaConfirmar } : {} }),
    voltar: () => router.back(),
  };
}
