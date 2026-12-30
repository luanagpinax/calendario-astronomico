/** View de Senha nova, aberta pelo link de Esqueci a senha. */
import { View } from 'react-native';

import { Botao, CaixaDeErro, Campo } from '@/components/global';
import { TelaDeConta } from '@/components/shared';

import { estilos } from './RedefinirSenhaPage.styles';
import { useRedefinirSenha } from './useRedefinirSenha';

export default function RedefinirSenhaPage() {
  const vm = useRedefinirSenha();
  const ocupado = vm.salvando || vm.saindo;

  return (
    <TelaDeConta titulo="Crie uma senha nova" subtitulo="Depois de salvar, você volta direto para o seu céu.">
      {!!vm.erros.geral && <CaixaDeErro mensagem={vm.erros.geral} />}

      <Campo
        rotulo="Senha nova (pelo menos 8 caracteres)"
        senha
        value={vm.senha}
        onChangeText={vm.alterarSenha}
        erro={vm.erros.senha}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onSubmitEditing={vm.salvar}
      />

      <Botao rotulo="Salvar senha" largo carregando={vm.salvando} disabled={ocupado} onPress={vm.salvar} />
      <View style={estilos['redefinir-senha__rodape']}>
        <Botao variante="texto" rotulo="Agora não, voltar para Entrar" disabled={ocupado} onPress={vm.voltarParaEntrar} />
      </View>
    </TelaDeConta>
  );
}
