import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useEntrarComGoogle } from '@/hooks/useEntrarComGoogle';

/** ViewModel da abertura: entrar com o Google ou seguir para e-mail. */
export function useBoasVindas() {
  const router = useRouter();
  const [erro, setErro] = useState<string>();
  const google = useEntrarComGoogle(setErro);

  return {
    erro,
    entrandoComGoogle: google.entrandoComGoogle,
    entrarComGoogle: () => {
      setErro(undefined);
      google.entrarComGoogle();
    },
    irParaCriarConta: () => router.push('/criar-conta'),
    irParaEntrar: () => router.push('/entrar'),
  };
}
