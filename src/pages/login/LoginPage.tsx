/**
 * View da tela de login (Entrar). Só desenha o que o ViewModel entrega.
 * Referência visual: protótipo Planetário, tela "Entrar".
 */
import { MaterialIcons } from '@expo/vector-icons';
import { useRef } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Campo, Texto, type ReferenciaDoCampo } from '@/components/global';
import { Domo } from '@/components/shared';
import { cores } from '@/theme';

import { estilos } from './LoginPage.styles';
import { useLogin } from './useLogin';

export default function LoginPage() {
  const vm = useLogin();
  const margens = useSafeAreaInsets();
  const ocupado = vm.enviando || vm.enviandoGoogle;
  const campoSenha = useRef<ReferenciaDoCampo>(null);

  return (
    <KeyboardAvoidingView style={estilos['login']} behavior="padding">
      <ScrollView contentContainerStyle={{ paddingBottom: margens.bottom + 24 }} keyboardShouldPersistTaps="handled">
        <Domo contexto="conta">
          {vm.podeVoltar && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              onPress={vm.voltar}
              style={[estilos['login__voltar'], { top: margens.top + 8 }]}
            >
              <MaterialIcons name="arrow-back" size={24} color={cores.texto} />
            </Pressable>
          )}
        </Domo>

        <View style={estilos['login__painel']}>
          <Texto papel="tela" accessibilityRole="header">
            Bem-vindo de volta ao domo
          </Texto>
          <Texto style={estilos['login__subtitulo']}>Entre para ver a programação do seu céu.</Texto>

          <View style={estilos['login__formulario']}>
            <Botao
              variante="google"
              rotulo="Continuar com o Google"
              largo
              carregando={vm.enviandoGoogle}
              disabled={ocupado}
              onPress={vm.entrarComGoogle}
            />

            <View style={estilos['login__divisor']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View style={estilos['login__divisor-linha']} />
              <Texto papel="apoio">ou</Texto>
              <View style={estilos['login__divisor-linha']} />
            </View>

            {!!vm.erros.geral && (
              <View style={estilos['login__erro']} accessibilityRole="alert">
                <MaterialIcons name="error-outline" size={22} color={cores.erro} />
                <Texto papel="apoio" tom="erro" style={estilos['login__erro-texto']}>
                  {vm.erros.geral}
                </Texto>
              </View>
            )}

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

            <Botao rotulo="Entrar" largo carregando={vm.enviando} disabled={ocupado} onPress={vm.entrar} />
            <View style={estilos['login__criar-conta']}>
              <Botao variante="texto" rotulo="Ainda não tenho conta" onPress={vm.irParaCriarConta} />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
