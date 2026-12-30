import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Stop } from 'react-native-svg';

import { useReduzirMovimento } from '@/hooks/useReduzirMovimento';
import { coresDoCeu } from '@/services/ceu/coresDoCeu';
import type { PosicaoNoCeu } from '@/services/ceu/posicaoNoCeu';
import { alturaDoDomo, cores, medidas } from '@/theme';

import { caminhoDaParteClara } from '../Lua/caminhoDaLua';
import { estilos } from './Domo.styles';
import { ALTURA_DA_SILHUETA, FOLGA_DO_HORIZONTE, caminhoDaSilhueta, pontoNoDomo, semearEstrelas, type Ponto } from './geometria';

export type ContextoDoDomo = keyof typeof alturaDoDomo | 'faixa';

/** O astro do evento desenhado no céu, já na posição do instante escolhido. */
export type AstroNoDomo =
  | { tipo: 'sol'; posicao: PosicaoNoCeu; /** De 0 a 1: quanto do Sol a Lua cobre (simulação). */ cobertura: number }
  | { tipo: 'lua'; posicao: PosicaoNoCeu; fracaoIluminada: number; ladoIluminado: 'esquerda' | 'direita'; /** Escurecimento do eclipse, de 0 a 1. */ sombra?: number }
  | { tipo: 'meteoros'; /** Posição do radiante, de onde os meteoros parecem sair. */ posicao: PosicaoNoCeu };

export interface DomoProps {
  /** Contexto da tela, que define a altura do domo (DESIGN.md, Layout). "faixa" é a das abas. */
  contexto: ContextoDoDomo;
  /** Altura do Sol no instante mostrado: decide noite, crepúsculo ou dia. Sem ela, noite. */
  alturaDoSol?: number;
  astro?: AstroNoDomo;
  /** Caminho do astro no céu ao longo do dia (posições em ordem de tempo), desenhado tracejado. */
  trajeto?: PosicaoNoCeu[];
  /** Plaquinha em letreiro sobre o astro: "sáb, 6 fev · 12:59". */
  rotulo?: string;
  /** Conteúdo sobre o céu, como o botão de voltar ou o local. */
  children?: ReactNode;
}

const QUANTIDADE_DE_ESTRELAS = 260;
const RAIO_DO_CEU = 900;
/** Uma volta do céu a cada ~9 minutos, como no protótipo (0,012 rad/s). */
const VOLTA_EM_MS = 523_000;
const estrelas = semearEstrelas(QUANTIDADE_DE_ESTRELAS, RAIO_DO_CEU);
const silhueta = caminhoDaSilhueta();

/**
 * O Domo (componente de assinatura): céu do local pela hora, estrelas girando
 * em volta do polo sul celeste, silhueta genérica de cidade no horizonte e,
 * quando há evento, o arco dele e o astro na posição calculada.
 * O desenho é decorativo para o TalkBack (as telas dizem em texto o que ele mostra);
 * os filhos, como o botão de voltar, continuam alcançáveis.
 */
export function Domo({ contexto, alturaDoSol = -30, astro, trajeto, rotulo, children }: DomoProps) {
  const { width: larguraDaJanela, height: alturaDaTela } = useWindowDimensions();
  // Largura do próprio domo: no tablet, o trilho de abas ocupa a lateral e o céu fica mais estreito que a janela.
  const [larguraMedida, setLarguraMedida] = useState<number | null>(null);
  const largura = larguraMedida ?? larguraDaJanela;
  const margens = useSafeAreaInsets();
  const reduzir = useReduzirMovimento();
  // "faixa": altura fixa de 124 dp nas abas Calendário, Avisos e Ajustes (já conta a barra de status).
  const altura = contexto === 'faixa' ? medidas.faixaDoDomo : alturaDaTela * alturaDoDomo[contexto];
  const escurecimento = astro?.tipo === 'sol' ? astro.cobertura : 0;
  const ceu = coresDoCeu(alturaDoSol, escurecimento);
  const topo = Math.min(altura * 0.45, margens.top + 96);
  const mostraEvento = astro !== undefined && altura > 160;

  return (
    <View style={[estilos['domo'], { height: altura }]} onLayout={(e) => setLarguraMedida(e.nativeEvent.layout.width)}>
      {/* O desenho é decorativo e fica fora do TalkBack; os botões passados como filhos continuam alcançáveis. */}
      <View style={estilos['domo__desenho']} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <LinearGradient colors={[ceu.zenite, ceu.meio, ceu.horizonte]} locations={[0, 0.7, 1]} style={estilos['domo__ceu']} />
        <CeuEstrelado largura={largura} altura={altura} opacidade={Math.max(0, 1 - ceu.claridade * 1.15)} parado={reduzir} />
        <LinearGradient colors={[cores.plateiaTransparente, ceu.horizonte]} style={estilos['domo__bruma']} />

        {mostraEvento && (
          <CorpoDoEvento astro={astro} trajeto={trajeto} largura={largura} altura={altura} topo={topo} corDoCeu={ceu.meio} rotulo={rotulo} />
        )}

        <Svg width={largura} height={ALTURA_DA_SILHUETA} viewBox="0 0 400 78" preserveAspectRatio="none" style={estilos['domo__silhueta']}>
          <Path d={silhueta} fill={cores.plateia} />
        </Svg>

        {mostraEvento && contexto !== 'faixa' && (
          <View style={[estilos['domo__pontos'], { top: altura - 22 }]}>
            <Text style={estilos['domo__ponto']}>Oeste</Text>
            <Text style={estilos['domo__ponto']}>Leste</Text>
          </View>
        )}
      </View>
      {children}
    </View>
  );
}

/** Estrelas girando devagar em volta do polo sul celeste, logo abaixo do horizonte. */
const CeuEstrelado = memo(function CeuEstrelado({ largura, altura, opacidade, parado }: { largura: number; altura: number; opacidade: number; parado: boolean }) {
  const giro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (parado || opacidade < 0.02) {
      giro.stopAnimation();
      return;
    }
    const volta = Animated.loop(Animated.timing(giro, { toValue: 1, duration: VOLTA_EM_MS, easing: Easing.linear, useNativeDriver: true }));
    volta.start();
    return () => volta.stop();
  }, [giro, parado, opacidade]);

  const rotacao = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const pontos = useMemo(
    () =>
      estrelas.map((e, i) => (
        <Circle key={i} cx={e.x} cy={e.y} r={e.raio} fill={e.lavanda ? cores.estrelaLavanda : cores.estrela} opacity={e.brilho} />
      )),
    [],
  );

  if (opacidade < 0.02) return null;
  return (
    <Animated.View
      style={[
        estilos['domo__estrelas'],
        {
          width: RAIO_DO_CEU * 2,
          height: RAIO_DO_CEU * 2,
          left: largura / 2 - RAIO_DO_CEU,
          top: altura + 70 - RAIO_DO_CEU,
          opacity: opacidade,
          transform: [{ rotate: rotacao }],
        },
      ]}
    >
      <Svg width={RAIO_DO_CEU * 2} height={RAIO_DO_CEU * 2}>{pontos}</Svg>
    </Animated.View>
  );
});

interface CorpoDoEventoProps {
  astro: AstroNoDomo;
  trajeto?: PosicaoNoCeu[];
  largura: number;
  altura: number;
  topo: number;
  corDoCeu: string;
  rotulo?: string;
}

function CorpoDoEvento({ astro, trajeto, largura, altura, topo, corDoCeu, rotulo }: CorpoDoEventoProps) {
  const paraPonto = (p: PosicaoNoCeu) => pontoNoDomo(p, largura, altura, topo);
  const horizonte = altura - FOLGA_DO_HORIZONTE;
  const caminho = useMemo(() => caminhoDoTrajeto((trajeto ?? []).map(paraPonto), horizonte), [trajeto, largura, altura, topo]);
  const acima = astro.posicao.altitude > -1;
  const p = paraPonto(astro.posicao);
  const raio = astro.tipo === 'sol' ? 22 : 24;

  return (
    <>
      <Svg width={largura} height={altura} style={estilos['domo__camada']}>
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0.15" stopColor={astro.tipo === 'sol' ? cores.haloDoSol : cores.haloDaLua} />
            <Stop offset="1" stopColor={cores.plateia} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {caminho !== '' && <Path d={caminho} stroke={cores.arcoDoEvento} strokeWidth={1.2} strokeDasharray="2 6" fill="none" />}
        {astro.tipo === 'meteoros' ? (
          <Meteoros radiante={{ x: p.x, y: Math.min(p.y, horizonte - 10) }} />
        ) : (
          acima && (
            <G>
              <Circle cx={p.x} cy={p.y} r={raio * 4} fill="url(#halo)" />
              {astro.tipo === 'sol' ? (
                <SolCoberto x={p.x} y={p.y} r={raio} cobertura={astro.cobertura} corDoCeu={corDoCeu} />
              ) : (
                <LuaNoCeu x={p.x} y={p.y} r={raio} fracao={astro.fracaoIluminada} lado={astro.ladoIluminado} sombra={astro.sombra ?? 0} />
              )}
            </G>
          )
        )}
      </Svg>
      {rotulo && acima && (
        <View pointerEvents="none" style={[estilos['domo__marcador'], { left: p.x - 120, top: Math.max(4, p.y - raio - 26 - 28) }]}>
          <Text style={estilos['domo__marcador-texto']}>{rotulo}</Text>
        </View>
      )}
    </>
  );
}

/** Junta os pontos acima do horizonte em trechos de linha (o astro pode nascer e se pôr no período). */
function caminhoDoTrajeto(pontos: Ponto[], horizonte: number): string {
  let d = '';
  let desenhando = false;
  for (const p of pontos) {
    if (p.y <= horizonte) {
      d += `${desenhando ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)} `;
      desenhando = true;
    } else desenhando = false;
  }
  return d.trim();
}

function SolCoberto({ x, y, r, cobertura, corDoCeu }: { x: number; y: number; r: number; cobertura: number; corDoCeu: string }) {
  // A Lua entra pelo canto de cima à direita; o deslocamento cai conforme cobre mais (simulação).
  const deslocamento = (1 - cobertura) * r * 2.05;
  return (
    <>
      <Circle cx={x} cy={y} r={r} fill={cores.sol} />
      {cobertura > 0.01 && <Circle cx={x + deslocamento * 0.7} cy={y - deslocamento * 0.7} r={r * 0.94} fill={corDoCeu} />}
    </>
  );
}

function LuaNoCeu({ x, y, r, fracao, lado, sombra }: { x: number; y: number; r: number; fracao: number; lado: 'esquerda' | 'direita'; sombra: number }) {
  const clara = caminhoDaParteClara(fracao, lado, x, y, r);
  return (
    <>
      <Circle cx={x} cy={y} r={r} fill={cores.luaEscura} />
      {clara !== '' ? <Path d={clara} fill={cores.luaClara} /> : <Circle cx={x} cy={y} r={r} stroke={cores.luaClara} strokeOpacity={0.6} strokeWidth={1.5} fill="none" />}
      {sombra > 0.01 && <Circle cx={x} cy={y} r={r} fill={cores.zenite} opacity={sombra * 0.4} />}
    </>
  );
}

/** Três riscos saindo do radiante. Parados: o movimento fica para quando o Domo ganhar animação própria. */
function Meteoros({ radiante }: { radiante: Ponto }) {
  const riscos = [-0.7, 0, 0.7].map((desvio, i) => {
    const angulo = -Math.PI / 2 + desvio;
    const inicio = 40 + i * 30;
    const comprimento = 44 + i * 10;
    const x1 = radiante.x + Math.cos(angulo) * inicio;
    const y1 = radiante.y + Math.sin(angulo) * inicio;
    return { x1, y1, x2: x1 + Math.cos(angulo) * comprimento, y2: y1 + Math.sin(angulo) * comprimento };
  });
  return (
    <G>
      <Circle cx={radiante.x} cy={radiante.y} r={3} fill={cores.estrela} opacity={0.8} />
      {riscos.map((r, i) => (
        <Line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke={cores.estrela} strokeOpacity={0.75 - i * 0.15} strokeWidth={1.6} strokeLinecap="round" />
      ))}
    </G>
  );
}
