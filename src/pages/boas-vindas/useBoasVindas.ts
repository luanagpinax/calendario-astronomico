import { useRouter } from 'expo-router';

/** ViewModel da abertura: por enquanto só navega. */
export function useBoasVindas() {
  const router = useRouter();
  return {
    irParaCriarConta: () => router.push('/criar-conta'),
    irParaEntrar: () => router.push('/entrar'),
  };
}
