/**
 * Folha do Material 3 que sobe do pé da tela, com véu atrás (DESIGN.md: folhas
 * com 30 dp no topo). Usada para confirmações curtas, como Sair e Excluir conta.
 *
 * O botão Voltar do Android e o toque no véu fecham a folha, a não ser que ela
 * esteja ocupada (por exemplo, excluindo a conta).
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { espacos } from '@/theme';

import { estilos } from './Folha.styles';

export interface FolhaProps {
  visivel: boolean;
  /** Pedido para fechar (Voltar, toque no véu). Ignorado enquanto ocupada. */
  aoFechar: () => void;
  /** Enquanto true, a folha não fecha por Voltar nem pelo véu. */
  ocupada?: boolean;
  /** Nome da folha para o leitor de tela, como "Sair da conta?". */
  rotulo: string;
  children: ReactNode;
}

export function Folha({ visivel, aoFechar, ocupada = false, rotulo, children }: FolhaProps) {
  const margens = useSafeAreaInsets();
  const subida = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visivel) return;
    let ativo = true;
    subida.setValue(1);
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduzir) => {
        if (!ativo) return;
        if (reduzir) subida.setValue(0);
        else Animated.timing(subida, { toValue: 0, duration: 450, easing: Easing.out(Easing.exp), useNativeDriver: true }).start();
      });
    return () => {
      ativo = false;
    };
  }, [visivel, subida]);

  const pedirParaFechar = () => {
    if (!ocupada) aoFechar();
  };

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={pedirParaFechar}
    >
      <View style={estilos['folha']}>
        <Pressable
          style={estilos['folha__veu']}
          onPress={pedirParaFechar}
          accessibilityLabel="Fechar"
          accessibilityRole="button"
          accessibilityState={{ disabled: ocupada }}
        />
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={rotulo}
          style={[
            estilos['folha__painel'],
            { paddingBottom: margens.bottom + espacos['3xl'] },
            { transform: [{ translateY: subida.interpolate({ inputRange: [0, 1], outputRange: [0, 80] }) }] },
          ]}
        >
          <View style={estilos['folha__alca']} />
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}
