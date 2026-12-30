/**
 * View do Início: o domo divide a tela com a próxima sessão do céu no alto,
 * o cartão da sessão sobe por cima do horizonte e a lista segue embaixo.
 * Referência visual: protótipo Planetário, tela Início.
 */
import { MaterialIcons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Texto } from '@/components/global';
import { AvisoRapido, Domo, EtiquetaDeVisibilidade, ItemDeEvento } from '@/components/shared';
import { alturaDoDomo, cores } from '@/theme';

import { estilos } from './InicioPage.styles';
import { useInicio } from './useInicio';

/** Quanto o cartão da sessão sobe por cima do horizonte do domo. */
const SOBREPOSICAO = 70;

export default function InicioPage() {
  const vm = useInicio();
  const margens = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const alturaDoCeu = height * alturaDoDomo.inicio;

  return (
    <View style={estilos['inicio']}>
      <View style={estilos['inicio__fundo']}>
        <Domo
          contexto="inicio"
          alturaDoSol={vm.sessao?.cena.alturaDoSol}
          astro={vm.sessao?.cena.astro}
          trajeto={vm.sessao?.cena.trajeto}
          rotulo={vm.sessao?.marca}
        />
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: alturaDoCeu - SOBREPOSICAO, paddingBottom: margens.bottom + 32 }}>
        <View style={estilos['inicio__conteudo']}>
          {vm.carregando ? (
            <View style={estilos['inicio__estado']} accessibilityLiveRegion="polite">
              <ActivityIndicator color={cores.violeta} />
              <Texto>Calculando o céu da sua cidade…</Texto>
            </View>
          ) : vm.erro ? (
            <View style={estilos['inicio__estado']} accessibilityLiveRegion="polite">
              <Texto papel="secao">Não deu para calcular o céu agora</Texto>
              <Texto>Tente de novo. Se continuar, troque o local e volte para ele.</Texto>
              <Botao rotulo="Tentar de novo" variante="contorno" onPress={vm.tentarDeNovo} />
            </View>
          ) : vm.sessao ? (
            <View style={estilos['sessao']}>
              <Texto papel="tela" accessibilityRole="header">
                {vm.sessao.titulo}
              </Texto>
              <Texto papel="apoio">{vm.sessao.quando}</Texto>
              <View style={estilos['sessao__info']}>
                <EtiquetaDeVisibilidade estado={vm.sessao.estado} />
                <Texto papel="apoio">{vm.sessao.data}</Texto>
              </View>
              <View style={estilos['sessao__hora']} accessible accessibilityLabel={`${vm.sessao.rotuloDaHora}: ${vm.sessao.hora}`}>
                <Text style={estilos['sessao__leitura']}>{vm.sessao.hora}</Text>
                <Texto papel="apoio">{vm.sessao.rotuloDaHora}</Texto>
              </View>
              <View style={estilos['sessao__botoes']}>
                <View style={estilos['sessao__botao']}>
                  <Botao
                    rotulo={vm.rotuloDoAviso}
                    variante={vm.avisoLigado ? 'ligado' : 'principal'}
                    largo
                    accessibilityState={{ checked: vm.avisoLigado }}
                    icone={<MaterialIcons name={vm.avisoLigado ? 'check' : 'notifications-none'} size={22} color={vm.avisoLigado ? cores.ambar : cores.ambarEscuro} />}
                    onPress={vm.alternarAviso}
                  />
                </View>
                <View style={estilos['sessao__botao']}>
                  <Botao rotulo="Ver no céu" variante="contorno" largo onPress={() => vm.abrirEvento(vm.sessao!.id)} />
                </View>
              </View>
            </View>
          ) : (
            <View style={estilos['inicio__estado']}>
              <Texto papel="secao">Nenhuma sessão marcada no céu</Texto>
              <Texto>Os próximos eventos aparecem aqui assim que o cálculo do ano seguinte estiver pronto.</Texto>
            </View>
          )}

          {vm.proximas.length > 0 && (
            <View style={estilos['inicio__secao']}>
              <Texto papel="secao" accessibilityRole="header" style={estilos['inicio__titulo-secao']}>
                Próximas sessões
              </Texto>
              {vm.proximas.map((item) => (
                <ItemDeEvento key={item.id} {...item} onPress={() => vm.abrirEvento(item.id)} />
              ))}
            </View>
          )}

          {vm.fuso !== '' && (
            <Texto papel="apoio" style={estilos['inicio__fuso']}>
              Horários no fuso {vm.fuso}.
            </Texto>
          )}
        </View>
      </ScrollView>

      <View style={[estilos['inicio__topo'], { top: margens.top + 8 }]} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Céu de ${vm.nomeDoLocal}. Trocar o local`}
          onPress={vm.trocarLocal}
          style={({ pressed }) => [estilos['local'], pressed && estilos['local--pressionado']]}
        >
          <MaterialIcons name="place" size={20} color={cores.texto} />
          <View style={estilos['local__texto']}>
            <Text style={estilos['local__rotulo']}>Céu de</Text>
            <Text style={estilos['local__nome']} numberOfLines={1}>
              {vm.nomeDoLocal}
            </Text>
          </View>
          <MaterialIcons name="expand-more" size={18} color={cores.texto} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sua conta"
          onPress={vm.abrirConta}
          style={({ pressed }) => [estilos['avatar'], pressed && estilos['local--pressionado']]}
        >
          <Text style={estilos['avatar__letra']}>{vm.inicialDaConta}</Text>
        </Pressable>
      </View>

      <AvisoRapido texto={vm.avisoRapido} aoSumir={vm.fecharAvisoRapido} />
    </View>
  );
}
