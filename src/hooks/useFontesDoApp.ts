import { Michroma_400Regular } from '@expo-google-fonts/michroma';
import { RedHatDisplay_700Bold } from '@expo-google-fonts/red-hat-display';
import { RedHatText_400Regular, RedHatText_600SemiBold } from '@expo-google-fonts/red-hat-text';
import { useFonts } from 'expo-font';

/** Carrega as fontes do DESIGN.md. Devolve true quando estão prontas (ou falharam). */
export function useFontesDoApp(): boolean {
  const [carregadas, erro] = useFonts({
    RedHatDisplay_700Bold,
    RedHatText_400Regular,
    RedHatText_600SemiBold,
    Michroma_400Regular,
  });
  // Se uma fonte falhar, o app abre com a fonte do sistema em vez de travar.
  return carregadas || erro !== null;
}
