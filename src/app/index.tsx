/** Ponto de entrada: manda cada pessoa para a primeira tela que ela pode ver. */
import { Redirect } from 'expo-router';

import { useSessaoStore } from '@/hooks/useSessaoStore';

export default function Entrada() {
  const logado = useSessaoStore((s) => s.usuario !== null);
  const temLocal = useSessaoStore((s) => s.local !== null);
  const redefinindoSenha = useSessaoStore((s) => s.redefinindoSenha);

  if (!logado) return <Redirect href="/boas-vindas" />;
  if (redefinindoSenha) return <Redirect href="/redefinir-senha" />;
  if (!temLocal) return <Redirect href="/escolher-local" />;
  return <Redirect href="/inicio" />;
}
