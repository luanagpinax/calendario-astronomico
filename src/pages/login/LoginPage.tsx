/**
 * View da tela de login (Entrar). Só desenha o que o ViewModel entrega.
 * Referência visual: protótipo Planetário, tela "Entrar".
 */
import { useRef } from 'react';
import { View } from 'react-native';

import { Botao, CaixaDeErro, Campo, type ReferenciaDoCampo } from '@/components/global';
import { DivisorOu, TelaDeConta } from '@/components/shared';

import { estilos } from './LoginPage.styles';
import { useLogin } from './useLogin';

export default function LoginPage() {
  const vm = useLogin();
  const ocupado = vm.enviando || vm.enviandoGoogle;
  const campoSenha = useRef<ReferenciaDoCampo>(null);

  return (
    <TelaDeConta
      titulo="Bem-vindo de volta ao domo"
      subtitulo="Entre para ver a programação do seu céu."
      aoVoltar={vm.podeVoltar ? vm.voltar : undefined}
    >
      <Botao
        variante="google"
        rotulo="Continuar com o Google"
        largo
        carregando={vm.enviandoGoogle}
        disabled={ocupado}
        onPress={vm.entrarComGoogle}
      />

      <DivisorOu />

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
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => campoSenha.current?.focus()}
      />
      <Campo
        ref={campoSenha}
        rotulo="Senha"
        senha
        value={vm.senha}
        onChangeText={vm.alterarSenha}
        erro={vm.erros.senha}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={vm.entrar}
      />
      <View style={estilos['login__esqueci']}>
        <Botao variante="texto" rotulo="Esqueci a senha" disabled={ocupado} onPress={vm.esqueciASenha} />
      </View>

      <Botao rotulo="Entrar" largo carregando={vm.enviando} disabled={ocupado} onPress={vm.entrar} />
      <View style={estilos['login__criar-conta']}>
        <Botao variante="texto" rotulo="Ainda não tenho conta" onPress={vm.irParaCriarConta} />
      </View>
    </TelaDeConta>
  );
}
