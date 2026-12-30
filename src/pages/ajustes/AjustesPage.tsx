/**
 * View de Ajustes (protótipo Planetário, aba Ajustes): o céu projetado,
 * a conta, Sair e Excluir conta. A lógica fica em useAjustes.ts.
 */
import { ScrollView, View } from 'react-native';

import { Botao, CaixaDeErro, Folha, LogoGoogle, Texto } from '@/components/global';
import { Domo, LinhaDeAjuste } from '@/components/shared';

import { estilos } from './AjustesPage.styles';
import { useAjustes } from './useAjustes';

export default function AjustesPage() {
  const vm = useAjustes();

  return (
    <View style={estilos['ajustes']}>
      <Domo contexto="faixa" />
      <ScrollView contentContainerStyle={estilos['ajustes__rolagem']}>
        <Texto papel="tela" accessibilityRole="header">
          Ajustes
        </Texto>

        <View style={estilos['ajustes__lista']}>
          <LinhaDeAjuste
            icone="place"
            titulo="Céu projetado"
            detalhe={vm.local}
            seta
            dica="Abre a escolha do local"
            onPress={vm.trocarLocal}
          />
          {!!vm.fuso && <LinhaDeAjuste icone="schedule" titulo="Fuso dos horários" detalhe={vm.fuso} />}
        </View>

        <View style={estilos['ajustes__secao']}>
          <Texto papel="secao" accessibilityRole="header">
            Conta
          </Texto>
          <View style={estilos['ajustes__lista']}>
            <LinhaDeAjuste icone="person-outline" titulo={vm.nome} detalhe={vm.email} />
            {!!vm.formaDeEntrar && (
              <LinhaDeAjuste
                icone={vm.entraComGoogle ? <LogoGoogle tamanho={20} /> : 'mail-outline'}
                titulo="Forma de entrar"
                detalhe={vm.formaDeEntrar}
              />
            )}
            <LinhaDeAjuste icone="logout" titulo="Sair da conta" onPress={vm.abrirSair} />
            <LinhaDeAjuste icone="delete-outline" titulo="Excluir conta" perigo onPress={vm.abrirExcluir} />
          </View>
        </View>
      </ScrollView>

      <Folha visivel={vm.folha === 'sair'} aoFechar={vm.fecharFolha} ocupada={vm.ocupada} rotulo="Sair da conta?">
        <Texto papel="secao" accessibilityRole="header">
          Sair da conta?
        </Texto>
        <Texto>Seu céu e seus avisos ficam guardados na conta. É só entrar de novo para voltar à sessão.</Texto>
        <Botao rotulo="Sair" largo carregando={vm.saindo} onPress={vm.sair} />
        <Botao rotulo="Ficar" variante="texto" largo disabled={vm.ocupada} onPress={vm.fecharFolha} />
      </Folha>

      <Folha visivel={vm.folha === 'excluir'} aoFechar={vm.fecharFolha} ocupada={vm.ocupada} rotulo="Excluir sua conta?">
        <Texto papel="secao" accessibilityRole="header">
          Excluir sua conta?
        </Texto>
        <Texto>{vm.textoDaExclusao}</Texto>
        {!!vm.erroAoExcluir && <CaixaDeErro mensagem={vm.erroAoExcluir} />}
        <Botao rotulo="Excluir conta" variante="perigo" largo carregando={vm.excluindo} onPress={vm.excluir} />
        <Botao rotulo="Cancelar" variante="texto" largo disabled={vm.ocupada} onPress={vm.fecharFolha} />
      </Folha>
    </View>
  );
}
