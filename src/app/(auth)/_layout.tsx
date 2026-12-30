import { Stack } from 'expo-router';

import { cores } from '@/theme';

export const unstable_settings = { initialRouteName: 'boas-vindas' };

export default function LayoutDeConta() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.plateia } }} />;
}
