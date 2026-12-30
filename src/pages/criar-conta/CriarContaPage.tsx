/**
 * View de Criar conta: o formulário e, depois de enviar, "Confira seu e-mail".
 * Referência visual: protótipo Planetário, tela "Garanta sua poltrona no domo".
 */
import { useRef } from 'react';
import { View } from 'react-native';

import { Botao, CaixaDeErro, Campo, Texto, type ReferenciaDoCampo } from '@/components/global';
import { DivisorOu, TelaDeConta } from '@/components/shared';

import { estilos } from './CriarContaPage.styles';
import { useCriarConta } from './useCriarConta';

export default function CriarContaPage() {
  const vm = useCriarConta();
  const campoEmail = useRef<ReferenciaDoCampo>(null);
  const campoSenha = useRef<ReferenciaDoCampo>(null);
  const ocupado = vm.enviando || vm.enviandoGoogle;

  if (vm.emailParaConfirmar) {
    return (
      <TelaDeConta
        titulo="Confira seu e-mail"
        subtitulo={`Mandamos um link para ${vm.emailParaConfirmar}. Abra o link neste celular para confirmar a conta e entrar.`}
      >
        <Texto papel="apoio">Não chegou em alguns minutos? Olhe a caixa de spam ou peça outro link.</Texto>
        {!!vm.erroDoReenvio && <CaixaDeErro mensagem={vm.erroDoReenvio} />}
        {vm.reenviado && (
          <Texto papel="apoio" tom="texto" accessibilityLiveRegion="polite">
            Pronto, mandamos outro link.
          </Texto>
        )}
        <Botao
          variante="contorno"
          rotulo="Mandar outro link"
          largo
          carregando={vm.reenviando}
          onPress={vm.reenviarLink}
        />
        <View style={estilos['criar-conta__rodape']}>
          <Botao variante="texto" rotulo="Já confirmei, quero entrar" onPress={vm.irParaEntrar} />
        </View>
      </TelaDeConta>
    );
  }

  return (
    <TelaDeConta
      titulo="Garanta sua poltrona no domo"
      subtitulo="Com uma conta, o seu céu e os seus avisos ficam guardados."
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
        rotulo="Como podemos te chamar?"
        value={vm.nome}
        onChangeText={vm.alterarNome}
        erro={vm.erros.nome}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => campoEmail.current?.focus()}
      />
      <Campo
        ref={campoEmail}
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
        rotulo="Senha (pelo menos 8 caracteres)"
        senha
        value={vm.senha}
        onChangeText={vm.alterarSenha}
        erro={vm.erros.senha}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={vm.criar}
      />

      <Botao rotulo="Criar conta" largo carregando={vm.enviando} disabled={ocupado} onPress={vm.criar} />
      <View style={estilos['criar-conta__rodape']}>
        <Botao variante="texto" rotulo="Já tenho conta" onPress={vm.irParaEntrar} />
      </View>
    </TelaDeConta>
  );
}
