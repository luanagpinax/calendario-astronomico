/**
 * View de Esqueci a senha. Abre como folha do Material 3 por cima de Entrar
 * (opções da rota em app/(auth)/_layout.tsx). Referência: folha "Esqueceu a senha?".
 */
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, CaixaDeErro, Campo, Texto } from '@/components/global';
import { espacos } from '@/theme';

import { estilos } from './EsqueciASenhaPage.styles';
import { useEsqueciASenha } from './useEsqueciASenha';

export default function EsqueciASenhaPage() {
  const vm = useEsqueciASenha();
  const margens = useSafeAreaInsets();
  const rodape = { paddingBottom: margens.bottom + espacos['3xl'] };

  if (vm.enviado) {
    return (
      <View style={[estilos['esqueci-a-senha'], rodape]}>
        <Texto papel="secao" accessibilityRole="header">
          Confira seu e-mail
        </Texto>
        <Texto accessibilityLiveRegion="polite">
          Se esse e-mail tiver conta, o link chega em alguns minutos. Abra o link neste celular para criar uma senha
          nova.
        </Texto>
        <Botao rotulo="Entendi" largo onPress={vm.fechar} />
      </View>
    );
  }

  return (
    <View style={[estilos['esqueci-a-senha'], rodape]}>
      <Texto papel="secao" accessibilityRole="header">
        Esqueceu a senha?
      </Texto>
      <Texto>Digite o e-mail da sua conta. Mandamos um link para você criar uma senha nova.</Texto>

      {!!vm.erros.geral && <CaixaDeErro mensagem={vm.erros.geral} />}

      <Campo
        rotulo="E-mail"
        value={vm.email}
        onChangeText={vm.alterarEmail}
        erro={vm.erros.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={vm.enviar}
      />
      <Botao rotulo="Enviar link" largo carregando={vm.enviando} onPress={vm.enviar} />
    </View>
  );
}
