/**
 * View da tela que explica as notificações antes do pedido do Android.
 * Folha do Material 3 que sobe sobre a tela anterior, com véu escuro.
 * Referência: protótipo Planetário, folha "Posso te chamar antes da sessão começar?".
 */
import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Texto } from '@/components/global';
import { cores } from '@/theme';

import { estilos } from './PermitirAvisosPage.styles';
import { usePermitirAvisos } from './usePermitirAvisos';

export default function PermitirAvisosPage() {
  const vm = usePermitirAvisos();
  const margens = useSafeAreaInsets();

  return (
    <View style={estilos['permitir-avisos']}>
      <Pressable
        style={estilos['permitir-avisos__veu']}
        onPress={vm.agoraNao}
        accessibilityRole="button"
        accessibilityLabel="Fechar"
      />
      <View
        style={[estilos['permitir-avisos__folha'], { paddingBottom: margens.bottom + 16 }]}
        accessibilityViewIsModal
      >
        <View style={estilos['permitir-avisos__alca']} />
        <View style={estilos['permitir-avisos__icone']}>
          <MaterialIcons name="notifications-active" size={28} color={cores.ambar} />
        </View>
        <Texto papel="secao" accessibilityRole="header">
          Posso te chamar antes da sessão começar?
        </Texto>
        <Texto style={estilos['permitir-avisos__texto']}>
          {vm.bloqueada
            ? 'As notificações do Estrelário estão desligadas no Android. Ligue nas configurações do aparelho para os avisos chegarem.'
            : 'Para avisar antes de cada evento, o Estrelário precisa enviar notificações. Você escolhe quais eventos e com quanta antecedência.'}
        </Texto>
        <View style={estilos['permitir-avisos__acoes']}>
          <Botao rotulo={vm.rotuloDoBotao} largo carregando={vm.pedindo} onPress={vm.continuar} />
          <Botao rotulo="Agora não" variante="texto" onPress={vm.agoraNao} disabled={vm.pedindo} />
        </View>
      </View>
    </View>
  );
}
