import { Botao } from '@/components/global';
import { TelaEmConstrucao } from '@/components/shared';

import { useEscolherLocal } from './useEscolherLocal';

/** Provisória. Tela de verdade: GPS ou cidade digitada. */
export default function EscolherLocalPage() {
  const vm = useEscolherLocal();
  return (
    <TelaEmConstrucao titulo="De onde você vai olhar o céu?" descricao="Aqui entram a localização por GPS e a busca por cidade.">
      <Botao rotulo="Usar São Paulo para testar" largo onPress={vm.usarLocalDeTeste} />
    </TelaEmConstrucao>
  );
}
