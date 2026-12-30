/**
 * View do Detalhe do evento: as luzes baixam, o domo se abre a 44% com o astro
 * no céu do local, e a folha sobe com o horário, a visibilidade e o que fazer.
 * Referência visual: protótipo Planetário, tela Detalhe.
 */
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Image, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Texto } from '@/components/global';
import { AvisoRapido, BotaoVoltar, Domo, EtiquetaDeVisibilidade } from '@/components/shared';
import { alturaDoDomo, cores } from '@/theme';

import { estilos } from './DetalheEventoPage.styles';
import { RelogioDoCeu } from './RelogioDoCeu';
import { useDetalheEvento } from './useDetalheEvento';

/** Espaço reservado embaixo para o botão fixo de aviso. */
const ALTURA_DO_RODAPE = 108;

export default function DetalheEventoPage() {
  const vm = useDetalheEvento();
  const margens = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const t = vm.tela;

  if (!t) {
    return (
      <View style={estilos['detalhe']}>
        <Domo contexto="detalhe" />
        <BotaoVoltar onPress={vm.voltar} />
        <View style={estilos['detalhe__estado']} accessibilityLiveRegion="polite">
          {vm.naoEncontrado ? (
            <>
              <Texto papel="secao" accessibilityRole="header">
                Não achamos esse evento
              </Texto>
              <Texto>Ele pode ser de outro ano. Volte e escolha um evento na lista.</Texto>
              <Botao rotulo="Voltar" variante="contorno" onPress={vm.voltar} />
            </>
          ) : (
            <>
              <ActivityIndicator color={cores.violeta} />
              <Texto>Calculando o céu da sua cidade…</Texto>
            </>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={estilos['detalhe']}>
      <View style={estilos['detalhe__fundo']}>
        <Domo contexto="detalhe" alturaDoSol={t.cena.alturaDoSol} astro={t.cena.astro} trajeto={t.cena.trajeto} rotulo={t.titulo} />
        <View style={estilos['detalhe__veu']} />
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: height * alturaDoDomo.detalhe - 6 }}>
        <View style={[estilos['folha'], { paddingBottom: ALTURA_DO_RODAPE + margens.bottom + 24, minHeight: height * (1 - alturaDoDomo.detalhe) + 6 }]}>
          <View style={estilos['folha__alca']} />
          <Texto papel="tela" accessibilityRole="header">
            {t.titulo}
          </Texto>
          <Texto style={estilos['folha__data']}>{t.data}</Texto>
          <EtiquetaDeVisibilidade estado={t.estado} />

          <View style={estilos['relogio']}>
            {vm.relogio ? (
              <>
                <Texto papel="apoio">Gire o céu: arraste para mudar a hora</Texto>
                <View style={estilos['relogio__linha']}>
                  <Text style={[estilos['relogio__hora'], !vm.relogio.noMelhor && estilos['relogio__hora--outra']]} accessibilityLiveRegion="polite">
                    {t.horaEscolhida}
                  </Text>
                  <Texto papel="apoio" style={estilos['relogio__posicao']}>
                    {t.posicao}
                  </Texto>
                </View>
                <RelogioDoCeu
                  fracao={vm.relogio.fracao}
                  valorFalado={`${t.horaEscolhida}, ${t.posicao ?? ''}`}
                  aoMover={vm.relogio.mover}
                  aoAvancar={vm.relogio.avancar}
                />
                <View style={estilos['relogio__linha']}>
                  <Texto papel="rotulo" tom="apoio">
                    {vm.relogio.inicio}
                  </Texto>
                  <Texto papel="rotulo" tom="apoio">
                    {vm.relogio.fim}
                  </Texto>
                </View>
                {vm.relogio.noMelhor ? (
                  <Texto papel="apoio">
                    {t.rotuloDaHora} no fuso {t.fuso}.
                  </Texto>
                ) : (
                  <Botao rotulo={`Voltar ao melhor horário (${t.horaPrincipal})`} variante="texto" onPress={vm.relogio.voltarAoMelhor} />
                )}
                {t.coberturaDoSol !== null && (
                  <>
                    <View style={estilos['cobertura']} accessible accessibilityLabel={`Sol coberto: ${t.coberturaDoSol}%, simulação`}>
                      <Texto papel="apoio">Sol coberto</Texto>
                      <View style={estilos['cobertura__barra']}>
                        <View style={[estilos['cobertura__preenchido'], { width: `${t.coberturaDoSol}%` }]} />
                      </View>
                      <Text style={estilos['cobertura__valor']}>{t.coberturaDoSol}%</Text>
                    </View>
                    <Texto papel="rotulo" tom="apoio">
                      Simulação aproximada entre o começo, o máximo e o fim calculados para o seu local.
                    </Texto>
                  </>
                )}
              </>
            ) : (
              <>
                <Texto papel="apoio">{t.rotuloDaHora}</Texto>
                <Text style={[estilos['relogio__hora'], t.estado === 'nao-visivel' && estilos['relogio__hora--outra']]}>{t.horaPrincipal}</Text>
                <Texto papel="apoio">Fuso {t.fuso}</Texto>
              </>
            )}
          </View>

          {t.protecao && (
            <View style={estilos['perigo']} accessibilityRole="alert">
              <MaterialIcons name="warning-amber" size={24} color={cores.parcial} />
              <Text style={estilos['perigo__texto']}>
                <Text style={estilos['perigo__forte']}>Proteja os olhos. </Text>
                {t.comoVer}
              </Text>
            </View>
          )}

          <View style={estilos['bloco']}>
            <Texto papel="secao" accessibilityRole="header">
              No seu céu
            </Texto>
            <Texto>{t.noSeuCeu}</Texto>
          </View>

          {!t.protecao && (
            <View style={estilos['bloco']}>
              <Texto papel="secao" accessibilityRole="header">
                Como ver
              </Texto>
              <Texto>{t.comoVer}</Texto>
            </View>
          )}

          <View style={estilos['foto']}>
            <Image source={t.imagem.fonte} style={estilos['foto__imagem']} accessibilityLabel={t.imagem.descricao} resizeMode="cover" />
            <Texto papel="rotulo" tom="apoio" style={estilos['foto__credito']}>
              {t.imagem.credito}
            </Texto>
          </View>
        </View>
      </ScrollView>

      <BotaoVoltar onPress={vm.voltar} />

      <LinearGradient colors={[cores.plateiaTransparente, cores.plateia]} locations={[0, 0.4]} style={[estilos['rodape'], { paddingBottom: margens.bottom + 20 }]}>
        <Botao
          rotulo={vm.rotuloDoAviso}
          variante={vm.avisoLigado ? 'ligado' : t.estado === 'nao-visivel' ? 'contorno' : 'principal'}
          largo
          accessibilityState={{ checked: vm.avisoLigado }}
          icone={
            <MaterialIcons
              name={vm.avisoLigado ? 'check' : 'notifications-none'}
              size={22}
              color={vm.avisoLigado ? cores.ambar : t.estado === 'nao-visivel' ? cores.texto : cores.ambarEscuro}
            />
          }
          onPress={vm.alternarAviso}
        />
      </LinearGradient>

      <AvisoRapido texto={vm.avisoRapido} aoSumir={vm.fecharAvisoRapido} distanciaDoFundo={ALTURA_DO_RODAPE + margens.bottom} />
    </View>
  );
}
