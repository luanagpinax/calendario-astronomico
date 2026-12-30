import { View } from 'react-native';

import { Botao } from '@/components/global';
import { TelaEmConstrucao } from '@/components/shared';

import { estilos } from './BoasVindasPage.styles';
import { useBoasVindas } from './useBoasVindas';

/** Provisória. Tela de verdade: domo a 72% e "Sente-se. As luzes vão se apagar." */
export default function BoasVindasPage() {
  const vm = useBoasVindas();
  return (
    <TelaEmConstrucao
      titulo="Sente-se. As luzes vão se apagar."
      descricao="O Estrelário projeta o céu da sua cidade e te avisa antes de cada eclipse, superlua e chuva de meteoros."
    >
      <View style={estilos['boas-vindas__botoes']}>
        <Botao rotulo="Criar conta com e-mail" largo onPress={vm.irParaCriarConta} />
        <Botao variante="texto" rotulo="Já tenho conta" onPress={vm.irParaEntrar} />
      </View>
    </TelaEmConstrucao>
  );
}
