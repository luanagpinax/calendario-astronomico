/**
 * ViewModel do Calendário: o mês com os eventos marcados nos dias, a lista das
 * sessões do mês e, ao tocar num dia, as sessões daquele dia ou a Lua da noite.
 */
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { useEventosDoLocal } from '@/hooks/useEventosDoLocal';
import { usePreferenciasDeAvisos } from '@/hooks/usePreferenciasDeAvisos';
import { avisoLigado } from '@/services/avisos';
import { aparenciaDaLua, chaveDoDia, inicioDoDiaNoFuso, nomesDasFases, partesNoFuso, type EventoAstronomico } from '@/services/astronomia';
import { ehFaseComum, estadoDeVisibilidade, linhaDaLista, textosDaEtiqueta, type EstadoDeVisibilidade } from '@/services/ceu/apresentacao';
import { MESES, diaDaSemana, tituloDoMes } from '@/services/ceu/datas';

export interface MarcaDoDia {
  tipo: 'evento';
  estado: EstadoDeVisibilidade;
}

export interface LuaDoDia {
  tipo: 'lua';
  fracaoIluminada: number;
  ladoIluminado: 'esquerda' | 'direita';
}

export interface DiaDoMes {
  dia: number;
  marca: MarcaDoDia | LuaDoDia | null;
  rotuloAcessivel: string;
}

export interface MesDoCalendario {
  ano: number;
  /** De 1 a 12. */
  mes: number;
}

export function proximoMes({ ano, mes }: MesDoCalendario, passo: number): MesDoCalendario {
  const indice = ano * 12 + (mes - 1) + passo;
  return { ano: Math.floor(indice / 12), mes: (indice % 12) + 1 };
}

const indiceDoMes = ({ ano, mes }: MesDoCalendario) => ano * 12 + mes;

/** Quantos dias o mês tem. mes de 1 a 12. */
export function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/**
 * Monta os dias do mês: eventos especiais ganham um ponto com a cor da
 * visibilidade; dias de mudança de fase ganham a Lua desenhada.
 */
export function montarDias(ano: number, mes: number, eventos: EventoAstronomico[], fuso: string): DiaDoMes[] {
  const porDia = new Map<string, EventoAstronomico[]>();
  for (const e of eventos) {
    const chave = chaveDoDia(e.instanteUtc, fuso);
    porDia.set(chave, [...(porDia.get(chave) ?? []), e]);
  }
  return Array.from({ length: diasNoMes(ano, mes) }, (_, i) => {
    const dia = i + 1;
    const doDia = porDia.get(`${ano}-${doisDigitos(mes)}-${doisDigitos(dia)}`) ?? [];
    const especial = doDia.find((e) => !ehFaseComum(e));
    const fase = doDia.find((e) => e.tipo === 'fase-da-lua');
    let marca: DiaDoMes['marca'] = null;
    if (especial) marca = { tipo: 'evento', estado: estadoDeVisibilidade(especial) };
    else if (fase && fase.tipo === 'fase-da-lua') marca = { tipo: 'lua', fracaoIluminada: fase.aparencia.fracaoIluminada, ladoIluminado: fase.aparencia.ladoIluminado };
    const nomes = doDia.map((e) => (e === especial ? `${e.titulo}, ${textosDaEtiqueta[estadoDeVisibilidade(e)].toLowerCase()}` : e.titulo));
    return { dia, marca, rotuloAcessivel: [`${dia} de ${MESES[mes - 1]}`, ...nomes].join(', ') };
  });
}

export function useCalendario() {
  const router = useRouter();
  const [agora] = useState(() => new Date());
  const { local, eventos, carregando, erro, tentarDeNovo } = useEventosDoLocal(agora);
  const { preferencias, escolhas } = usePreferenciasDeAvisos();
  const fuso = local?.fuso ?? 'America/Sao_Paulo';

  const hoje = partesNoFuso(agora, fuso);
  const primeiro: MesDoCalendario = { ano: hoje.ano, mes: hoje.mes };
  // O app calcula este ano e o próximo: dá para andar até dezembro do ano que vem.
  const ultimo: MesDoCalendario = { ano: hoje.ano + 1, mes: 12 };
  const [mesAtual, setMesAtual] = useState<MesDoCalendario>(primeiro);
  const [diaSelecionado, setDiaSelecionado] = useState<number | null>(null);

  const doMes = useMemo(
    () =>
      eventos.filter((e) => {
        const p = partesNoFuso(e.instanteUtc, fuso);
        return p.ano === mesAtual.ano && p.mes === mesAtual.mes;
      }),
    [eventos, fuso, mesAtual],
  );

  const dias = useMemo(() => montarDias(mesAtual.ano, mesAtual.mes, doMes, fuso), [doMes, fuso, mesAtual]);

  const selecionados = diaSelecionado === null ? doMes : doMes.filter((e) => partesNoFuso(e.instanteUtc, fuso).dia === diaSelecionado);

  /** Dia tocado sem evento: a Lua como fica no céu às 21h daquela noite. */
  const luaDaNoite = useMemo(() => {
    if (diaSelecionado === null || selecionados.length > 0 || !local) return null;
    const noite = new Date(inicioDoDiaNoFuso(mesAtual.ano, mesAtual.mes, diaSelecionado, fuso).getTime() + 21 * 3_600_000);
    const aparencia = aparenciaDaLua(noite, local.latitude);
    return { nome: nomesDasFases[aparencia.nome], fracaoIluminada: aparencia.fracaoIluminada, ladoIluminado: aparencia.ladoIluminado, hemisferio: aparencia.hemisferio };
  }, [diaSelecionado, selecionados.length, local, mesAtual, fuso]);

  const mudarDeMes = (passo: number) => {
    setMesAtual((m) => proximoMes(m, passo));
    setDiaSelecionado(null);
  };

  return {
    carregando,
    erro,
    tentarDeNovo,
    tituloDoMes: tituloDoMes(mesAtual.ano, mesAtual.mes),
    podeVoltar: indiceDoMes(mesAtual) > indiceDoMes(primeiro),
    podeAvancar: indiceDoMes(mesAtual) < indiceDoMes(ultimo),
    mesAnterior: () => mudarDeMes(-1),
    mesSeguinte: () => mudarDeMes(1),
    /** Quantas casas vazias antes do dia 1 (a semana começa no domingo). */
    casasVazias: diaDaSemana(mesAtual.ano, mesAtual.mes, 1),
    dias,
    diaSelecionado,
    tocarDia: (dia: number) => setDiaSelecionado((atual) => (atual === dia ? null : dia)),
    tituloDaLista: diaSelecionado === null ? 'Sessões do mês' : `${diaSelecionado} de ${MESES[mesAtual.mes - 1]}`,
    lista: selecionados.map((e) => ({ ...linhaDaLista(e, fuso), avisoLigado: avisoLigado(e, preferencias, escolhas) })),
    luaDaNoite,
    abrirEvento: (id: string) => router.push({ pathname: '/evento/[id]', params: { id } }),
  };
}
