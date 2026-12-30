/**
 * Layout raiz: carrega fontes, lê a sessão e protege as rotas.
 * Login obrigatório: sem conta, só as telas de (auth) existem.
 * Com conta e sem local, só Escolher local. Com os dois, o app.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useFontesDoApp } from '@/hooks/useFontesDoApp';
import { useSessaoStore } from '@/hooks/useSessaoStore';
import { useSincronizarSessao } from '@/hooks/useSincronizarSessao';
import { cores } from '@/theme';

SplashScreen.preventAutoHideAsync();

const clienteDeDados = new QueryClient();

export default function LayoutRaiz() {
  const fontesProntas = useFontesDoApp();
  const lendoSessao = useSincronizarSessao();
  const logado = useSessaoStore((s) => s.usuario !== null);
  const temLocal = useSessaoStore((s) => s.local !== null);
  const pronto = fontesProntas && !lendoSessao;

  useEffect(() => {
    if (pronto) SplashScreen.hideAsync();
  }, [pronto]);

  if (!pronto) return null;

  return (
    <QueryClientProvider client={clienteDeDados}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.plateia } }}>
          <Stack.Screen name="index" />
          <Stack.Protected guard={!logado}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={logado && !temLocal}>
            <Stack.Screen name="escolher-local" />
          </Stack.Protected>
          <Stack.Protected guard={logado && temLocal}>
            <Stack.Screen name="(abas)" />
            <Stack.Screen name="evento/[id]" />
          </Stack.Protected>
        </Stack>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
