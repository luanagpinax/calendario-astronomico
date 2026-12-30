/**
 * Barra de 4 abas (Material 3). Provisória no visual: a versão final segue
 * o protótipo, com a pílula violeta (#2E2378) na aba ativa e o céu girando na troca.
 */
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { cores, fontes } from '@/theme';

type NomeDoIcone = ComponentProps<typeof MaterialIcons>['name'];

const abas: { nome: string; titulo: string; icone: NomeDoIcone }[] = [
  { nome: 'inicio', titulo: 'Início', icone: 'home' },
  { nome: 'calendario', titulo: 'Calendário', icone: 'calendar-month' },
  { nome: 'avisos', titulo: 'Avisos', icone: 'notifications' },
  { nome: 'ajustes', titulo: 'Ajustes', icone: 'settings' },
];

export const unstable_settings = { initialRouteName: 'inicio' };

export default function LayoutDasAbas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: cores.plateia },
        tabBarStyle: { backgroundColor: cores.superficie, borderTopColor: cores.linha },
        tabBarActiveTintColor: cores.texto,
        tabBarInactiveTintColor: cores.apoio,
        tabBarLabelStyle: { fontFamily: fontes.textoSemiBold, fontSize: 12 },
      }}
    >
      {abas.map(({ nome, titulo, icone }) => (
        <Tabs.Screen
          key={nome}
          name={nome}
          options={{
            title: titulo,
            tabBarIcon: ({ color, size }) => <MaterialIcons name={icone} color={color as string} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
