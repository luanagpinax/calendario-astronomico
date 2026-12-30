import { Stack } from 'expo-router';

import { cores, raios } from '@/theme';

export const unstable_settings = { initialRouteName: 'boas-vindas' };

export default function LayoutDeConta() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.plateia } }}>
      {/* Esqueci a senha abre como folha do Material 3, por cima de Entrar. */}
      <Stack.Screen
        name="esqueci-a-senha"
        options={{
          presentation: 'formSheet',
          sheetAllowedDetents: 'fitToContents',
          sheetCornerRadius: raios.folha,
          sheetGrabberVisible: true,
          contentStyle: { backgroundColor: cores.superficieAlta },
        }}
      />
    </Stack>
  );
}
