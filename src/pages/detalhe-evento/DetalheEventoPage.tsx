import { useLocalSearchParams } from 'expo-router';

import { TelaEmConstrucao } from '@/components/shared';

/** Provisória. Tela de verdade: domo a 44%, relógio do céu e cartão da sessão. */
export default function DetalheEventoPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TelaEmConstrucao titulo="Detalhe do evento" descricao={`Evento ${id}: visibilidade, melhor horário e o botão Avisar antes.`} />;
}
