/**
 * Barra de 4 abas (Material 3), com a pílula violeta na aba ativa.
 * Ainda falta o céu girando na troca de aba e o trilho lateral em tablets.
 */
import { Tabs } from 'expo-router';

import { IconeDaAba, type NomeDoIcone } from '@/components/shared';
import { cores, fontes } from '@/theme';

export const unstable_settings = { initialRouteName: 'inicio' };

const abas: { nome: string; titulo: string; icone: NomeDoIcone }[] = [
  { nome: 'inicio', titulo: 'Início', icone: 'home' },
  { nome: 'calendario', titulo: 'Calendário', icone: 'calendar-month' },
  { nome: 'avisos', titulo: 'Avisos', icone: 'notifications' },
  { nome: 'ajustes', titulo: 'Ajustes', icone: 'settings' },
];

export default function LayoutDasAbas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: cores.plateia },
        tabBarStyle: { backgroundColor: cores.superficie, borderTopColor: cores.linha, height: 80, paddingTop: 12 },
        tabBarActiveTintColor: cores.texto,
        tabBarInactiveTintColor: cores.apoio,
        tabBarLabelStyle: { fontFamily: fontes.textoSemiBold, fontSize: 12, marginTop: 4 },
      }}
    >
      {abas.map(({ nome, titulo, icone }) => (
        <Tabs.Screen
          key={nome}
          name={nome}
          options={{
            title: titulo,
            tabBarIcon: ({ focused }) => <IconeDaAba nome={icone} ativo={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}
