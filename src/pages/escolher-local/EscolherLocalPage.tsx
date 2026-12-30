/**
 * View de Escolher local: GPS ou busca de cidade.
 * Aparece depois do login, quando a conta ainda não tem local, e em "Trocar local".
 * Referência visual: protótipo Planetário, tela "Qual céu vamos projetar?".
 */
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, Campo, Texto, type ReferenciaDoCampo } from '@/components/global';
import { Domo } from '@/components/shared';
import { cores } from '@/theme';

import { estilos } from './EscolherLocalPage.styles';
import { useEscolherLocal, type ResultadoDaBusca } from './useEscolherLocal';

export default function EscolherLocalPage() {
  const vm = useEscolherLocal();
  const margens = useSafeAreaInsets();
  const campoBusca = useRef<ReferenciaDoCampo>(null);

  useEffect(() => {
    if (vm.pedidoDeFoco > 0) campoBusca.current?.focus();
  }, [vm.pedidoDeFoco]);

  if (vm.etapa === 'carregando') {
    return (
      <View style={estilos['carregando']} accessibilityLiveRegion="polite">
        <ActivityIndicator size="large" color={cores.violeta} />
        <Texto>Abrindo o seu céu…</Texto>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={estilos['escolher-local']} behavior="padding">
      <ScrollView contentContainerStyle={{ paddingBottom: margens.bottom + 24 }} keyboardShouldPersistTaps="handled">
        <Domo contexto="conta">
          {vm.trocando && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              onPress={vm.voltar}
              style={[estilos['escolher-local__voltar'], { top: margens.top + 8 }]}
            >
              <MaterialIcons name="arrow-back" size={24} color={cores.texto} />
            </Pressable>
          )}
        </Domo>

        <View style={estilos['escolher-local__painel']}>
          {vm.etapa === 'explicando-gps' ? (
            <ExplicacaoDoGps aoContinuar={vm.continuarComGps} aoPreferirBuscar={vm.preferirBuscar} />
          ) : (
            <>
              <Texto papel="tela" accessibilityRole="header">
                Qual céu vamos projetar?
              </Texto>
              <Texto style={estilos['escolher-local__subtitulo']}>
                O que dá para ver e o horário de cada evento mudam de cidade para cidade.
              </Texto>

              <View style={estilos['escolher-local__formulario']}>
                <Botao
                  rotulo="Usar minha localização"
                  largo
                  icone={<MaterialIcons name="my-location" size={22} color={cores.ambarEscuro} />}
                  carregando={vm.localizando}
                  disabled={vm.ocupado}
                  onPress={vm.usarLocalizacao}
                  accessibilityHint="Mostra o céu da cidade onde você está agora"
                />
                {vm.localizando && (
                  <Texto style={estilos['escolher-local__status']} accessibilityLiveRegion="polite">
                    Procurando onde você está…
                  </Texto>
                )}

                {vm.aviso && (
                  <View style={estilos['escolher-local__aviso']} accessibilityRole="alert">
                    <View style={estilos['escolher-local__aviso-linha']}>
                      <MaterialIcons name="location-off" size={22} color={cores.apoio} />
                      <Texto papel="apoio" tom="texto" style={estilos['escolher-local__aviso-texto']}>
                        {vm.aviso.mensagem}
                      </Texto>
                    </View>
                    {vm.aviso.podeAbrirConfiguracoes && (
                      <View style={estilos['escolher-local__aviso-acao']}>
                        <Botao variante="texto" rotulo="Abrir configurações" onPress={vm.abrirConfiguracoes} />
                      </View>
                    )}
                  </View>
                )}

                <View style={estilos['escolher-local__divisor']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <View style={estilos['escolher-local__divisor-linha']} />
                  <Texto papel="apoio">ou</Texto>
                  <View style={estilos['escolher-local__divisor-linha']} />
                </View>

                <Campo
                  ref={campoBusca}
                  rotulo="Buscar cidade"
                  placeholder="Ex.: Recife"
                  icone={<MaterialIcons name="search" size={22} color={cores.apoio} />}
                  value={vm.busca}
                  onChangeText={vm.alterarBusca}
                  autoCapitalize="words"
                  autoCorrect={false}
                  autoComplete="off"
                  returnKeyType="search"
                  editable={!vm.salvando}
                />
              </View>

              {vm.salvando && !vm.localizando && (
                <Texto style={[estilos['escolher-local__status'], estilos['escolher-local__status--guardando']]} accessibilityLiveRegion="polite">
                  Guardando o local…
                </Texto>
              )}

              <ListaDeCidades
                buscou={vm.buscou}
                resultados={vm.resultados}
                desativada={vm.ocupado}
                aoEscolher={vm.escolher}
              />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ListaDeCidades({
  buscou,
  resultados,
  desativada,
  aoEscolher,
}: {
  buscou: boolean;
  resultados: ResultadoDaBusca[];
  desativada: boolean;
  aoEscolher: (resultado: ResultadoDaBusca) => void;
}) {
  if (!buscou) return null;

  if (resultados.length === 0) {
    return (
      <View style={estilos['resultados__vazio']} accessibilityLiveRegion="polite">
        <Texto papel="secao">Nenhuma cidade com esse nome no mapa</Texto>
        <Texto papel="apoio">
          Confira a grafia ou tente uma cidade vizinha. A busca tem só cidades do Brasil; fora do país, use a sua
          localização.
        </Texto>
      </View>
    );
  }

  return (
    <View style={estilos['resultados']} accessibilityRole="list">
      {resultados.map((resultado) => (
        <Pressable
          key={resultado.chave}
          accessibilityRole="button"
          accessibilityLabel={resultado.rotuloAcessivel}
          accessibilityState={{ disabled: desativada }}
          disabled={desativada}
          onPress={() => aoEscolher(resultado)}
          style={({ pressed }) => [estilos['resultados__item'], pressed && estilos['resultados__item--pressionado']]}
        >
          <MaterialIcons name="place" size={22} color={cores.violeta} />
          <View style={estilos['resultados__textos']}>
            <Texto style={estilos['resultados__nome']}>{resultado.nome}</Texto>
            <Texto papel="apoio">{resultado.fuso}</Texto>
          </View>
          <MaterialIcons name="chevron-right" size={22} color={cores.apoio} />
        </Pressable>
      ))}
    </View>
  );
}

function ExplicacaoDoGps({ aoContinuar, aoPreferirBuscar }: { aoContinuar: () => void; aoPreferirBuscar: () => void }) {
  return (
    <>
      <View style={estilos['explicacao__icone']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <MaterialIcons name="my-location" size={28} color={cores.texto} />
      </View>
      <View style={estilos['explicacao']}>
        <Texto papel="tela" accessibilityRole="header">
          Vamos achar a sua cidade
        </Texto>
        <View style={estilos['explicacao__pontos']}>
          <View style={estilos['explicacao__ponto']}>
            <MaterialIcons name="place" size={22} color={cores.violeta} />
            <Texto style={estilos['explicacao__ponto-texto']}>
              O Estrelário usa a localização só para saber a cidade e o fuso dos horários.
            </Texto>
          </View>
          <View style={estilos['explicacao__ponto']}>
            <MaterialIcons name="blur-on" size={22} color={cores.violeta} />
            <Texto style={estilos['explicacao__ponto-texto']}>
              A posição fica arredondada, com cerca de 1 km de folga. O endereço exato não é guardado.
            </Texto>
          </View>
          <View style={estilos['explicacao__ponto']}>
            <MaterialIcons name="smartphone" size={22} color={cores.violeta} />
            <Texto style={estilos['explicacao__ponto-texto']}>
              Em seguida, o Android pergunta se pode. Pode escolher “Só desta vez”.
            </Texto>
          </View>
        </View>
        <Botao rotulo="Continuar" largo onPress={aoContinuar} />
        <View style={estilos['explicacao__alternativa']}>
          <Botao variante="texto" rotulo="Prefiro buscar a cidade" onPress={aoPreferirBuscar} />
        </View>
      </View>
    </>
  );
}
