/**
 * Preferências de avisos da conta (TanStack Query), para a aba Avisos, o botão
 * "Avisar antes" e o agendamento das notificações.
 *
 * As mudanças aparecem na hora (atualização otimista) e são guardadas no
 * aparelho e na conta pelo preferenciasService.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  carregarEscolhas,
  carregarPreferencias,
  salvarEscolha,
  salvarPreferencias,
} from '@/services/avisos/preferenciasService';
import {
  preferenciasPadrao,
  type Antecedencia,
  type EscolhasPorEvento,
  type PreferenciasDeAvisos,
  type TipoDeEvento,
} from '@/services/avisos';

import { useSessaoStore } from './useSessaoStore';

export const chavesDosAvisos = {
  preferencias: (usuarioId: string | undefined) => ['avisos', 'preferencias', usuarioId] as const,
  escolhas: (usuarioId: string | undefined) => ['avisos', 'escolhas', usuarioId] as const,
};

export function usePreferenciasDeAvisos() {
  const usuarioId = useSessaoStore((s) => s.usuario?.id);
  const cliente = useQueryClient();
  const chavePreferencias = chavesDosAvisos.preferencias(usuarioId);
  const chaveEscolhas = chavesDosAvisos.escolhas(usuarioId);

  const consultaPreferencias = useQuery({
    queryKey: chavePreferencias,
    queryFn: () => carregarPreferencias(usuarioId!),
    enabled: Boolean(usuarioId),
    staleTime: 5 * 60 * 1000,
  });

  const consultaEscolhas = useQuery({
    queryKey: chaveEscolhas,
    queryFn: () => carregarEscolhas(usuarioId!),
    enabled: Boolean(usuarioId),
    staleTime: 5 * 60 * 1000,
  });

  const mudarPreferencias = useMutation({
    mutationFn: (novas: PreferenciasDeAvisos) => salvarPreferencias(usuarioId!, novas),
    onMutate: (novas) => cliente.setQueryData(chavePreferencias, novas),
  });

  const mudarEscolha = useMutation({
    mutationFn: ({ eventoId, ligado }: { eventoId: string; ligado: boolean }) =>
      salvarEscolha(usuarioId!, eventoId, ligado),
    onMutate: ({ eventoId, ligado }) =>
      cliente.setQueryData<EscolhasPorEvento>(chaveEscolhas, (atuais) => ({ ...atuais, [eventoId]: ligado })),
  });

  const preferencias = consultaPreferencias.data ?? preferenciasPadrao;

  return {
    carregando: consultaPreferencias.isPending || consultaEscolhas.isPending,
    preferencias,
    escolhas: consultaEscolhas.data ?? {},
    definirAntecedencia: (antecedencia: Antecedencia) => mudarPreferencias.mutate({ ...preferencias, antecedencia }),
    definirTipo: (tipo: TipoDeEvento, ligado: boolean) =>
      mudarPreferencias.mutate({ ...preferencias, tipos: { ...preferencias.tipos, [tipo]: ligado } }),
    definirAvisoDoEvento: (eventoId: string, ligado: boolean) => mudarEscolha.mutate({ eventoId, ligado }),
  };
}
