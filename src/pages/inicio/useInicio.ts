/**
 * ViewModel do Início: a próxima sessão do céu no local escolhido, em destaque,
 * e as próximas na lista. Não desenha nada.
 */
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useAvisoDoEvento } from '@/hooks/useAvisoDoEvento';
import { useEventosDoLocal } from '@/hooks/useEventosDoLocal';
import { usePreferenciasDeAvisos } from '@/hooks/usePreferenciasDeAvisos';
import { useSessaoStore } from '@/hooks/useSessaoStore';
import { avisoLigado } from '@/services/avisos';
import { formatarHorario, inicioDoDiaNoFuso, partesNoFuso, type EventoAstronomico } from '@/services/astronomia';
import { ehFaseComum, estadoDeVisibilidade, horarioPrincipal, linhaDaLista } from '@/services/ceu/apresentacao';
import { cenaDoEvento } from '@/services/ceu/cena';
import { contagemRegressiva, dataCurta, dataPorExtenso } from '@/services/ceu/datas';
import { rotuloDoFuso } from '@/services/local/fuso';

/** Quantas sessões aparecem na lista abaixo do destaque. */
export const QUANTIDADE_NA_LISTA = 6;

/**
 * Escolhe o destaque: o próximo evento que dá para ver daqui e que não é uma
 * fase comum da Lua (essas acontecem toda semana). Sem nenhum, o próximo evento.
 */
export function escolherDestaque(futuros: EventoAstronomico[]): EventoAstronomico | null {
  return futuros.find((e) => !ehFaseComum(e) && estadoDeVisibilidade(e) !== 'nao-visivel') ?? futuros[0] ?? null;
}

export function useInicio() {
  const router = useRouter();
  const [agora] = useState(() => new Date());
  const { local, eventos, carregando, erro, tentarDeNovo } = useEventosDoLocal(agora);
  const usuario = useSessaoStore((s) => s.usuario);
  const { preferencias, escolhas } = usePreferenciasDeAvisos();
  const [avisoRapido, setAvisoRapido] = useState<string | null>(null);
  const fecharAvisoRapido = useCallback(() => setAvisoRapido(null), []);

  const { destaque, proximos } = useMemo(() => {
    if (!local) return { destaque: null, proximos: [] };
    // Eventos de hoje continuam na tela até o fim do dia no fuso do local.
    const { ano, mes, dia } = partesNoFuso(agora, local.fuso);
    const comecoDeHoje = inicioDoDiaNoFuso(ano, mes, dia, local.fuso);
    const futuros = eventos.filter((e) => e.instanteUtc >= comecoDeHoje);
    const escolhido = escolherDestaque(futuros);
    return { destaque: escolhido, proximos: futuros.filter((e) => e !== escolhido).slice(0, QUANTIDADE_NA_LISTA) };
  }, [eventos, local, agora]);

  const aviso = useAvisoDoEvento(destaque);

  const sessao = useMemo(() => {
    if (!destaque || !local) return null;
    const horario = horarioPrincipal(destaque);
    return {
      id: destaque.id,
      titulo: destaque.titulo,
      quando: `A próxima sessão no seu céu começa ${contagemRegressiva(destaque.instanteUtc, agora, local.fuso)}.`,
      data: dataPorExtenso(destaque.instanteUtc, local.fuso),
      hora: formatarHorario(horario.instante, local.fuso),
      rotuloDaHora: horario.aproximado ? `${horario.rotulo}, aproximado` : horario.rotulo,
      estado: estadoDeVisibilidade(destaque),
      cena: cenaDoEvento(destaque, local, horario.instante),
      marca: `${dataCurta(destaque.instanteUtc, local.fuso)} · ${formatarHorario(horario.instante, local.fuso)}`,
    };
  }, [destaque, local, agora]);

  return {
    carregando,
    erro,
    tentarDeNovo,
    nomeDoLocal: local?.nome ?? '',
    inicialDaConta: (usuario?.nome || usuario?.email || 'V').trim().charAt(0).toUpperCase(),
    sessao,
    avisoLigado: aviso.ligado,
    rotuloDoAviso: aviso.ligado ? `Aviso ligado · ${aviso.antecedencia}` : 'Avisar antes',
    alternarAviso: () => setAvisoRapido(aviso.alternar()),
    avisoRapido,
    fecharAvisoRapido,
    proximas: local ? proximos.map((e) => ({ ...linhaDaLista(e, local.fuso), avisoLigado: avisoLigado(e, preferencias, escolhas) })) : [],
    fuso: local ? rotuloDoFuso(local.fuso, agora) : '',
    abrirEvento: (id: string) => router.push({ pathname: '/evento/[id]', params: { id } }),
    trocarLocal: () => router.push('/trocar-local'),
    abrirConta: () => router.navigate('/ajustes'),
  };
}
