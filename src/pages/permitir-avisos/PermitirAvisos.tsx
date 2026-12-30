/**
 * View da folha que explica as notificações antes do pedido do Android.
 * Montada uma vez no layout raiz e aberta por useAvisoDoEvento ou pela aba Avisos.
 * Referência: protótipo Planetário, folha "Posso te chamar antes da sessão começar?".
 */
import { MaterialIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { Botao, Folha, Texto } from '@/components/global';
import { cores } from '@/theme';

import { estilos } from './PermitirAvisos.styles';
import { usePermitirAvisos } from './usePermitirAvisos';

export function PermitirAvisos() {
  const vm = usePermitirAvisos();

  return (
    <Folha
      visivel={vm.visivel}
      aoFechar={vm.agoraNao}
      ocupada={vm.pedindo}
      rotulo="Posso te chamar antes da sessão começar?"
    >
      <View style={estilos['permitir-avisos__icone']}>
        <MaterialIcons name="notifications-active" size={26} color={cores.ambar} />
      </View>
      <Texto papel="secao" accessibilityRole="header">
        Posso te chamar antes da sessão começar?
      </Texto>
      <Texto>
        {vm.bloqueada
          ? 'As notificações do Estrelário estão desligadas no Android. Ligue nas configurações do aparelho para os avisos chegarem.'
          : 'Para avisar antes de cada evento, o Estrelário precisa enviar notificações. Você escolhe quais eventos e com quanta antecedência.'}
      </Texto>
      <Botao rotulo={vm.rotuloDoBotao} largo carregando={vm.pedindo} onPress={vm.continuar} />
      <Botao rotulo="Agora não" variante="texto" largo disabled={vm.pedindo} onPress={vm.agoraNao} />
    </Folha>
  );
}
