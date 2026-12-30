/**
 * Relógio do céu (DESIGN.md, Components): arrastar muda a hora e move o astro
 * pelo arco no Domo. Para o TalkBack é um controle ajustável: deslizar para
 * cima ou para baixo avança ou volta 15 minutos.
 */
import { useRef, useState } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';

import { estilos } from './DetalheEventoPage.styles';

export interface RelogioDoCeuProps {
  /** Posição de 0 (começo da janela) a 1 (fim). */
  fracao: number;
  /** Hora mostrada, para o leitor de tela. */
  valorFalado: string;
  aoMover: (fracao: number) => void;
  aoAvancar: (passos: number) => void;
}

const TAMANHO_DO_PINO = 28;

export function RelogioDoCeu({ fracao, valorFalado, aoMover, aoAvancar }: RelogioDoCeuProps) {
  const [largura, setLargura] = useState(0);
  const larguraRef = useRef(0);
  const aoMoverRef = useRef(aoMover);
  aoMoverRef.current = aoMover;

  const mover = (x: number) => {
    const util = larguraRef.current - TAMANHO_DO_PINO;
    if (util <= 0) return;
    aoMoverRef.current(Math.max(0, Math.min(1, (x - TAMANHO_DO_PINO / 2) / util)));
  };

  const gestos = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Não deixa a rolagem da folha roubar o arraste.
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => mover(e.nativeEvent.locationX),
      onPanResponderMove: (e) => mover(e.nativeEvent.locationX),
    }),
  ).current;

  const aoMedir = (e: LayoutChangeEvent) => {
    larguraRef.current = e.nativeEvent.layout.width;
    setLargura(e.nativeEvent.layout.width);
  };

  const esquerda = Math.max(0, Math.min(1, fracao)) * Math.max(0, largura - TAMANHO_DO_PINO);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Hora no céu"
      accessibilityHint="Deslize para cima ou para baixo para mudar 15 minutos"
      accessibilityValue={{ text: valorFalado }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => aoAvancar(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      onLayout={aoMedir}
      style={estilos['relogio__trilho-area']}
      {...gestos.panHandlers}
    >
      <View style={estilos['relogio__trilho']} pointerEvents="none" />
      <View style={[estilos['relogio__pino'], { left: esquerda }]} pointerEvents="none" />
    </View>
  );
}
