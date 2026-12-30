/**
 * Navegação das 4 abas (Material 3), com a pílula violeta na aba ativa.
 * No celular é a barra de baixo; em janelas de 600 dp ou mais (tablet,
 * dobrável aberto) vira o trilho lateral, com o rótulo embaixo do ícone.
 * Ainda falta o céu girando na troca de aba.
 */
import { Tabs } from 'expo-router';

import { IconeDaAba, type NomeDoIcone } from '@/components/shared';
import { useClasseDaJanela } from '@/hooks/useClasseDaJanela';
import { cores, fontes, medidas } from '@/theme';

export const unstable_settings = { initialRouteName: 'inicio' };

const abas: { nome: string; titulo: string; icone: NomeDoIcone }[] = [
  { nome: 'inicio', titulo: 'Início', icone: 'home' },
  { nome: 'calendario', titulo: 'Calendário', icone: 'calendar-month' },
  { nome: 'avisos', titulo: 'Avisos', icone: 'notifications' },
  { nome: 'ajustes', titulo: 'Ajustes', icone: 'settings' },
];

const estiloDaBarra = {
  backgroundColor: cores.superficie,
  borderTopColor: cores.linha,
  height: medidas.barraDeAbas,
  paddingTop: 12,
};

const estiloDoTrilho = {
  backgroundColor: cores.superficie,
  borderRightColor: cores.linha,
  width: medidas.trilhoDeAbas,
  paddingTop: 44,
};

export default function LayoutDasAbas() {
  const comTrilho = useClasseDaJanela() !== 'compacta';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: cores.plateia },
        tabBarPosition: comTrilho ? 'left' : 'bottom',
        tabBarVariant: comTrilho ? 'material' : 'uikit',
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: comTrilho ? estiloDoTrilho : estiloDaBarra,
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
