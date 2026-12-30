import { useSessaoStore, type LocalEscolhido } from '@/hooks/useSessaoStore';

/** Local provisório para testar a navegação até a busca por GPS e por cidade existir. */
const localDeTeste: LocalEscolhido = {
  nome: 'São Paulo, SP',
  latitude: -23.5505,
  longitude: -46.6333,
  fuso: 'America/Sao_Paulo',
};

/** ViewModel provisório de Escolher local. */
export function useEscolherLocal() {
  const definirLocal = useSessaoStore((s) => s.definirLocal);
  return {
    usarLocalDeTeste: () => definirLocal(localDeTeste),
  };
}
