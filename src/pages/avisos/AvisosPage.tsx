/**
 * View da aba Avisos ("Seus avisos").
 * Referência: protótipo Planetário. Seções: Sessões marcadas, Quando avisar, Avisar sozinho.
 */
import { MaterialIcons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, ScrollView, Switch, View } from 'react-native';

import { Botao, Texto } from '@/components/global';
import { Domo } from '@/components/shared';
import { cores } from '@/theme';

import { estilos } from './AvisosPage.styles';
import { useAvisos, type LinhaDeSessao } from './useAvisos';

export default function AvisosPage() {
  const vm = useAvisos();

  return (
    <View style={estilos['avisos']}>
      <Domo contexto="faixa" />
      <ScrollView contentContainerStyle={estilos['avisos__rolagem']}>
        <Texto papel="tela" accessibilityRole="header">
          Seus avisos
        </Texto>

        {vm.notificacoesBloqueadas && (
          <View style={estilos['avisos__alerta']} accessibilityRole="alert">
            <MaterialIcons name="notifications-off" size={22} color={cores.erro} />
            <View style={estilos['avisos__alerta-texto']}>
              <Texto papel="apoio" tom="erro">
                As notificações estão desligadas no Android, então nenhum aviso vai chegar.
              </Texto>
              <Pressable
                accessibilityRole="button"
                onPress={vm.abrirConfiguracoes}
                style={estilos['avisos__alerta-botao']}
              >
                <Texto papel="rotulo" tom="erro" style={estilos['avisos__alerta-rotulo']}>
                  Abrir configurações
                </Texto>
              </Pressable>
            </View>
          </View>
        )}

        {vm.faltaPermitir && (
          <View style={estilos['avisos__lembrete']}>
            <MaterialIcons name="notifications-none" size={22} color={cores.apoio} />
            <View style={estilos['avisos__alerta-texto']}>
              <Texto papel="apoio">Os avisos só chegam depois que você permitir as notificações.</Texto>
              <Pressable
                accessibilityRole="button"
                onPress={vm.permitirNotificacoes}
                style={estilos['avisos__alerta-botao']}
              >
                <Texto papel="rotulo" style={estilos['avisos__lembrete-rotulo']}>
                  Permitir notificações
                </Texto>
              </Pressable>
            </View>
          </View>
        )}

        <View style={estilos['avisos__secao']}>
          <Texto papel="secao" accessibilityRole="header">
            Sessões marcadas
          </Texto>
          {vm.carregando ? (
            <View style={estilos['avisos__carregando']} accessibilityLiveRegion="polite">
              <ActivityIndicator color={cores.violeta} />
              <Texto papel="apoio">Calculando o seu céu…</Texto>
            </View>
          ) : vm.totalDeSessoes === 0 ? (
            <View style={estilos['avisos__vazio']}>
              <Texto papel="rotulo">Nenhuma sessão marcada ainda</Texto>
              <Texto papel="apoio">Abra um evento e toque em Avisar antes. Ele aparece aqui.</Texto>
              <Botao rotulo="Ver a próxima sessão" variante="contorno" onPress={vm.verProximaSessao} />
            </View>
          ) : (
            <View>
              {vm.sessoes.map((sessao) => (
                <ItemDaSessao key={sessao.id} sessao={sessao} aoTocar={() => vm.abrirEvento(sessao.id)} />
              ))}
              {vm.podeMostrarTodas && (
                <Botao
                  rotulo={`Mostrar todas (${vm.totalDeSessoes})`}
                  variante="texto"
                  onPress={vm.mostrarTodas}
                />
              )}
            </View>
          )}
        </View>

        <View style={estilos['avisos__secao']}>
          <Texto papel="secao" accessibilityRole="header">
            Quando avisar
          </Texto>
          <View style={estilos['avisos__chips']} accessibilityRole="radiogroup" accessibilityLabel="Antecedência dos avisos">
            {vm.opcoesDeAntecedencia.map((opcao) => (
              <Pressable
                key={opcao.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: opcao.escolhida }}
                onPress={() => vm.definirAntecedencia(opcao.id)}
                style={({ pressed }) => [
                  estilos['chip'],
                  opcao.escolhida && estilos['chip--escolhido'],
                  pressed && estilos['chip--pressionado'],
                ]}
              >
                {opcao.escolhida && <MaterialIcons name="check" size={18} color={cores.texto} />}
                <Texto papel="rotulo">{opcao.rotulo}</Texto>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={estilos['avisos__secao']}>
          <Texto papel="secao" accessibilityRole="header">
            Avisar sozinho
          </Texto>
          <Texto papel="apoio">Novos eventos destes tipos já entram na sua lista de avisos.</Texto>
          <View style={estilos['avisos__tipos']}>
            {vm.tipos.map((tipo) => (
              <Pressable
                key={tipo.id}
                accessibilityRole="switch"
                accessibilityState={{ checked: tipo.ligado }}
                accessibilityLabel={tipo.rotulo}
                onPress={() => vm.definirTipo(tipo.id, !tipo.ligado)}
                style={estilos['avisos__tipo']}
              >
                <Texto papel="corpo" tom="texto" style={estilos['avisos__tipo-rotulo']}>
                  {tipo.rotulo}
                </Texto>
                <Switch
                  value={tipo.ligado}
                  onValueChange={(ligado) => vm.definirTipo(tipo.id, ligado)}
                  trackColor={{ false: cores.linha, true: cores.violeta }}
                  thumbColor={tipo.ligado ? cores.branco : cores.apoio}
                  importantForAccessibility="no-hide-descendants"
                  accessibilityElementsHidden
                />
              </Pressable>
            ))}
          </View>
        </View>

        {vm.rotuloDoFuso && (
          <Texto papel="apoio" style={estilos['avisos__fuso']}>
            Horários no fuso {vm.rotuloDoFuso}.
          </Texto>
        )}
      </ScrollView>
    </View>
  );
}

function ItemDaSessao({ sessao, aoTocar }: { sessao: LinhaDeSessao; aoTocar: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sessao.descricao}
      accessibilityHint="Abre o evento"
      onPress={aoTocar}
      style={({ pressed }) => [estilos['sessao'], pressed && estilos['sessao--pressionada']]}
    >
      <View style={estilos['sessao__data']}>
        <Texto papel="leituraPequena" tom="apoio">
          {sessao.mes}
        </Texto>
        <Texto papel="leitura" style={estilos['sessao__dia']}>{sessao.dia}</Texto>
      </View>
      <View style={estilos['sessao__textos']}>
        <Texto papel="corpo" tom="texto" numberOfLines={2}>
          {sessao.titulo}
        </Texto>
        <Texto papel="apoio">{sessao.quando}</Texto>
      </View>
      <MaterialIcons name="notifications" size={20} color={cores.ambar} />
    </Pressable>
  );
}
