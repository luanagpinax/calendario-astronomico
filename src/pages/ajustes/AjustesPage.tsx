import { Botao } from '@/components/global';
import { TelaEmConstrucao } from '@/components/shared';

import { useAjustes } from './useAjustes';

/** Provisória. Tela de verdade: local, avisos, forma de entrar, Sair e Excluir conta. */
export default function AjustesPage() {
  const vm = useAjustes();
  return (
    <TelaEmConstrucao titulo="Ajustes" descricao="Local, avisos, forma de entrar, Sair e Excluir conta.">
      <Botao variante="contorno" rotulo="Sair" largo carregando={vm.saindo} onPress={vm.sair} />
    </TelaEmConstrucao>
  );
}
