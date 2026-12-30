import { MaterialIcons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cores, espacos } from '@/theme';

import { estilos } from './BotaoVoltar.styles';

export interface BotaoVoltarProps {
  onPress: () => void;
}

/** Botão redondo de voltar, sobre o céu do domo (DESIGN.md: 48 dp, contorno fino). */
export function BotaoVoltar({ onPress }: BotaoVoltarProps) {
  const margens = useSafeAreaInsets();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      onPress={onPress}
      style={({ pressed }) => [
        estilos['botao-voltar'],
        { top: margens.top + espacos.sm },
        pressed && estilos['botao-voltar--pressionado'],
      ]}
    >
      <MaterialIcons name="arrow-back" size={24} color={cores.texto} />
    </Pressable>
  );
}
