/**
 * View do Calendário: o domo vira uma faixa no alto, o mês aparece em grade
 * com os eventos marcados, e a lista mostra as sessões do mês ou do dia tocado.
 * Referência visual: protótipo Planetário, tela "Programação do céu".
 */
import { MaterialIcons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Texto } from '@/components/global';
import { Domo, ItemDeEvento, Lua } from '@/components/shared';
import { cores } from '@/theme';

import { estilos } from './CalendarioPage.styles';
import { useCalendario, type DiaDoMes } from './useCalendario';

const SEMANA = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

export default function CalendarioPage() {
  const vm = useCalendario();
  const margens = useSafeAreaInsets();

  return (
    <View style={estilos['calendario']}>
      <Domo contexto="faixa" />
      <ScrollView contentContainerStyle={[estilos['calendario__conteudo'], { paddingBottom: margens.bottom + 32 }]}>
        <Texto papel="tela" accessibilityRole="header" style={estilos['calendario__titulo']}>
          Programação do céu
        </Texto>

        <View style={estilos['calendario__mes']}>
          <BotaoDoMes icone="chevron-left" rotulo="Mês anterior" ativo={vm.podeVoltar} onPress={vm.mesAnterior} />
          <Texto papel="secao" accessibilityRole="header" accessibilityLiveRegion="polite">
            {vm.tituloDoMes}
          </Texto>
          <BotaoDoMes icone="chevron-right" rotulo="Próximo mês" ativo={vm.podeAvancar} onPress={vm.mesSeguinte} />
        </View>

        <View style={estilos['grade']}>
          {SEMANA.map((d) => (
            <View key={d} style={estilos['grade__casa']} accessibilityElementsHidden importantForAccessibility="no">
              <Text style={estilos['grade__semana']}>{d}</Text>
            </View>
          ))}
          {Array.from({ length: vm.casasVazias }, (_, i) => (
            <View key={`vazia-${i}`} style={estilos['grade__casa']} />
          ))}
          {vm.dias.map((d) => (
            <Dia key={d.dia} dia={d} selecionado={vm.diaSelecionado === d.dia} onPress={() => vm.tocarDia(d.dia)} />
          ))}
        </View>

        <View style={estilos['legenda']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={estilos['legenda__item']}>
            <View style={[estilos['ponto'], estilos['ponto--visivel']]} />
            <Texto papel="rotulo" tom="apoio">Visível daqui</Texto>
          </View>
          <View style={estilos['legenda__item']}>
            <View style={[estilos['ponto'], estilos['ponto--parcial']]} />
            <Texto papel="rotulo" tom="apoio">Parcial</Texto>
          </View>
          <View style={estilos['legenda__item']}>
            <View style={[estilos['ponto'], estilos['ponto--nao-visivel']]} />
            <Texto papel="rotulo" tom="apoio">Não visível</Texto>
          </View>
          <View style={estilos['legenda__item']}>
            <Lua fracaoIluminada={0.5} ladoIluminado="esquerda" tamanho={14} contorno={5} />
            <Texto papel="rotulo" tom="apoio">Fase da Lua</Texto>
          </View>
        </View>

        <View style={estilos['calendario__secao']}>
          <Texto papel="secao" accessibilityRole="header" style={estilos['calendario__titulo-secao']}>
            {vm.tituloDaLista}
          </Texto>
          {vm.carregando ? (
            <View style={estilos['calendario__vazio']} accessibilityLiveRegion="polite">
              <ActivityIndicator color={cores.violeta} />
              <Texto>Calculando o céu da sua cidade…</Texto>
            </View>
          ) : vm.erro ? (
            <View style={estilos['calendario__vazio']}>
              <Texto>Não deu para calcular o céu agora.</Texto>
              <Botao rotulo="Tentar de novo" variante="contorno" onPress={vm.tentarDeNovo} />
            </View>
          ) : vm.luaDaNoite ? (
            <View style={estilos['calendario__vazio']}>
              <Lua fracaoIluminada={vm.luaDaNoite.fracaoIluminada} ladoIluminado={vm.luaDaNoite.ladoIluminado} tamanho={56} />
              <Texto papel="corpo" tom="texto" style={estilos['calendario__lua-nome']}>
                {vm.luaDaNoite.nome}
              </Texto>
              <Texto papel="apoio">
                Sem sessão especial. A Lua fica assim no seu céu nesta noite, vista do hemisfério {vm.luaDaNoite.hemisferio}.
              </Texto>
            </View>
          ) : vm.lista.length === 0 ? (
            <View style={estilos['calendario__vazio']}>
              <Texto>Nenhuma sessão neste mês.</Texto>
            </View>
          ) : (
            vm.lista.map((item) => <ItemDeEvento key={item.id} {...item} onPress={() => vm.abrirEvento(item.id)} />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function BotaoDoMes({ icone, rotulo, ativo, onPress }: { icone: 'chevron-left' | 'chevron-right'; rotulo: string; ativo: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: !ativo }}
      disabled={!ativo}
      onPress={onPress}
      style={({ pressed }) => [estilos['botao-do-mes'], !ativo && estilos['botao-do-mes--desativado'], pressed && estilos['botao-do-mes--pressionado']]}
    >
      <MaterialIcons name={icone} size={24} color={cores.texto} />
    </Pressable>
  );
}

function Dia({ dia, selecionado, onPress }: { dia: DiaDoMes; selecionado: boolean; onPress: () => void }) {
  const { marca } = dia;
  return (
    <View style={estilos['grade__casa']}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dia.rotuloAcessivel}
        accessibilityState={{ selected: selecionado }}
        onPress={onPress}
        style={[estilos['dia'], marca?.tipo === 'evento' && estilos['dia--com-evento'], selecionado && estilos['dia--selecionado']]}
      >
        <Text style={estilos['dia__numero']}>{dia.dia}</Text>
        {marca?.tipo === 'evento' ? (
          <View style={[estilos['ponto'], estilos[`ponto--${marca.estado}`]]} />
        ) : marca?.tipo === 'lua' ? (
          <Lua fracaoIluminada={marca.fracaoIluminada} ladoIluminado={marca.ladoIluminado} tamanho={14} contorno={5} />
        ) : (
          <View style={estilos['dia__sem-marca']} />
        )}
      </Pressable>
    </View>
  );
}
