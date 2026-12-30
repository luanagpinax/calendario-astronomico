/**
 * View da abertura. Referência: protótipo Planetário, tela de boas-vindas
 * (domo a 72% e o texto apoiado num degradê que escurece até a plateia).
 */
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, CaixaDeErro, Texto } from '@/components/global';
import { Domo } from '@/components/shared';
import { cores, espacos } from '@/theme';

import { estilos } from './BoasVindasPage.styles';
import { useBoasVindas } from './useBoasVindas';

export default function BoasVindasPage() {
  const vm = useBoasVindas();
  const margens = useSafeAreaInsets();

  return (
    <View style={estilos['boas-vindas']}>
      <View style={estilos['boas-vindas__domo']}>
        <Domo contexto="abertura" />
      </View>

      <ScrollView
        contentContainerStyle={estilos['boas-vindas__rolagem']}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[cores.plateiaTransparente, cores.plateia]}
          locations={[0, 0.26]}
          style={[estilos['boas-vindas__texto'], { paddingBottom: margens.bottom + espacos['3xl'] + espacos.sm }]}
        >
          <Texto papel="boasVindas" accessibilityRole="header">
            Sente-se. As luzes vão se apagar.
          </Texto>
          <Texto>
            O Estrelário projeta o céu da sua cidade e te avisa antes de cada eclipse, superlua e chuva de meteoros.
          </Texto>

          <View style={estilos['boas-vindas__botoes']}>
            {!!vm.erro && <CaixaDeErro mensagem={vm.erro} />}
            <Botao
              variante="google"
              rotulo="Continuar com o Google"
              largo
              carregando={vm.entrandoComGoogle}
              onPress={vm.entrarComGoogle}
            />
            <Botao rotulo="Criar conta com e-mail" largo disabled={vm.entrandoComGoogle} onPress={vm.irParaCriarConta} />
            <Botao variante="texto" rotulo="Já tenho conta" disabled={vm.entrandoComGoogle} onPress={vm.irParaEntrar} />
          </View>
        </LinearGradient>
      </ScrollView>
    </View>
  );
}
