/**
 * Model das preferências de avisos: ler e guardar o que a pessoa escolheu.
 *
 * Em linguagem simples: igual ao local escolhido, as escolhas ficam em dois lugares.
 * - No aparelho (AsyncStorage): os avisos são agendados no próprio celular,
 *   então ele precisa saber das escolhas mesmo sem internet.
 * - Na conta, no Supabase: para a pessoa achar os mesmos avisos em outro celular.
 *   Tabelas preferencias_avisos (uma linha por conta, criada com a conta) e
 *   avisos_por_evento (uma linha por evento em que ela mexeu). Regras de acesso
 *   (RLS): cada pessoa só lê e muda as próprias linhas.
 * Se a internet falhar ao salvar, a mudança fica marcada como pendente no
 * aparelho e vai para a conta na próxima leitura.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AntecedenciaAviso } from '../supabase/banco.types';
import { obterSupabase, supabaseConfigurado } from '../supabase/cliente';
import {
  antecedencias,
  preferenciasPadrao,
  type EscolhasPorEvento,
  type PreferenciasDeAvisos,
} from './tipos';

interface Guardado<T> {
  valor: T;
  /** Preferências: true quando ainda não deu para salvar na conta. */
  pendente: boolean;
}

/** Escolhas por evento: as que ainda não foram para a conta ficam listadas. */
interface EscolhasGuardadas {
  valor: EscolhasPorEvento;
  pendentes: string[];
}

const chavePreferencias = (usuarioId: string) => `estrelario:avisos:preferencias:${usuarioId}`;
const chaveEscolhas = (usuarioId: string) => `estrelario:avisos:escolhas:${usuarioId}`;

interface LinhaDePreferencias {
  antecedencia: AntecedenciaAviso;
  avisar_eclipses: boolean;
  avisar_superluas: boolean;
  avisar_fases_lua: boolean;
  avisar_chuvas_meteoros: boolean;
}

export function preferenciasDaLinha(linha: LinhaDePreferencias): PreferenciasDeAvisos {
  return {
    antecedencia: antecedencias.includes(linha.antecedencia) ? linha.antecedencia : preferenciasPadrao.antecedencia,
    tipos: {
      eclipses: linha.avisar_eclipses,
      superluas: linha.avisar_superluas,
      'fases-da-lua': linha.avisar_fases_lua,
      'chuvas-de-meteoros': linha.avisar_chuvas_meteoros,
    },
  };
}

export function linhaDasPreferencias(preferencias: PreferenciasDeAvisos): LinhaDePreferencias {
  return {
    antecedencia: preferencias.antecedencia,
    avisar_eclipses: preferencias.tipos.eclipses,
    avisar_superluas: preferencias.tipos.superluas,
    avisar_fases_lua: preferencias.tipos['fases-da-lua'],
    avisar_chuvas_meteoros: preferencias.tipos['chuvas-de-meteoros'],
  };
}

async function lerJson<T>(chave: string): Promise<T | null> {
  try {
    const texto = await AsyncStorage.getItem(chave);
    return texto ? (JSON.parse(texto) as T) : null;
  } catch {
    return null;
  }
}

async function guardarJson(chave: string, valor: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem espaço no aparelho: a conta continua com a cópia oficial.
  }
}

// ---------------------------------------------------------------------------
// Preferências (antecedência e "Avisar sozinho")
// ---------------------------------------------------------------------------

async function lerPreferenciasDaConta(usuarioId: string): Promise<PreferenciasDeAvisos | null | undefined> {
  if (!supabaseConfigurado()) return undefined;
  try {
    const { data, error } = await obterSupabase()
      .from('preferencias_avisos')
      .select('antecedencia, avisar_eclipses, avisar_superluas, avisar_fases_lua, avisar_chuvas_meteoros')
      .eq('usuario_id', usuarioId)
      .maybeSingle();
    if (error) return undefined;
    return data ? preferenciasDaLinha(data as LinhaDePreferencias) : null;
  } catch {
    return undefined;
  }
}

async function salvarPreferenciasNaConta(usuarioId: string, preferencias: PreferenciasDeAvisos): Promise<boolean> {
  if (!supabaseConfigurado()) return false;
  try {
    // A linha nasce com a conta; o update só muda a da própria pessoa (RLS).
    const { error } = await obterSupabase()
      .from('preferencias_avisos')
      .update(linhaDasPreferencias(preferencias))
      .eq('usuario_id', usuarioId);
    return !error;
  } catch {
    return false;
  }
}

/** Preferências da conta. Nunca falha: sem conta nem aparelho, devolve os padrões. */
export async function carregarPreferencias(usuarioId: string): Promise<PreferenciasDeAvisos> {
  const noAparelho = await lerJson<Guardado<PreferenciasDeAvisos>>(chavePreferencias(usuarioId));

  if (noAparelho?.pendente) {
    if (await salvarPreferenciasNaConta(usuarioId, noAparelho.valor)) {
      await guardarJson(chavePreferencias(usuarioId), { valor: noAparelho.valor, pendente: false });
    }
    return noAparelho.valor;
  }

  const naConta = await lerPreferenciasDaConta(usuarioId);
  if (naConta) {
    await guardarJson(chavePreferencias(usuarioId), { valor: naConta, pendente: false });
    return naConta;
  }
  return noAparelho?.valor ?? preferenciasPadrao;
}

/** Guarda no aparelho na hora e tenta a conta. Nunca falha para a pessoa. */
export async function salvarPreferencias(usuarioId: string, preferencias: PreferenciasDeAvisos): Promise<void> {
  await guardarJson(chavePreferencias(usuarioId), { valor: preferencias, pendente: true });
  if (await salvarPreferenciasNaConta(usuarioId, preferencias)) {
    await guardarJson(chavePreferencias(usuarioId), { valor: preferencias, pendente: false });
  }
}

// ---------------------------------------------------------------------------
// Escolhas evento por evento ("Avisar antes")
// ---------------------------------------------------------------------------

async function lerEscolhasDaConta(usuarioId: string): Promise<EscolhasPorEvento | undefined> {
  if (!supabaseConfigurado()) return undefined;
  try {
    const { data, error } = await obterSupabase()
      .from('avisos_por_evento')
      .select('evento_id, ligado')
      .eq('usuario_id', usuarioId);
    if (error || !data) return undefined;
    const escolhas: EscolhasPorEvento = {};
    for (const linha of data as { evento_id: string; ligado: boolean }[]) escolhas[linha.evento_id] = linha.ligado;
    return escolhas;
  } catch {
    return undefined;
  }
}

async function salvarEscolhasNaConta(usuarioId: string, escolhas: EscolhasPorEvento): Promise<boolean> {
  const linhas = Object.entries(escolhas).map(([evento_id, ligado]) => ({ usuario_id: usuarioId, evento_id, ligado }));
  if (linhas.length === 0) return true;
  if (!supabaseConfigurado()) return false;
  try {
    const { error } = await obterSupabase()
      .from('avisos_por_evento')
      .upsert(linhas, { onConflict: 'usuario_id,evento_id' });
    return !error;
  } catch {
    return false;
  }
}

function somente(escolhas: EscolhasPorEvento, ids: string[]): EscolhasPorEvento {
  return Object.fromEntries(ids.filter((id) => id in escolhas).map((id) => [id, escolhas[id]]));
}

/** Escolhas da conta, juntando as que ainda estão só no aparelho. */
export async function carregarEscolhas(usuarioId: string): Promise<EscolhasPorEvento> {
  const noAparelho = await lerJson<EscolhasGuardadas>(chaveEscolhas(usuarioId));
  let pendentes = noAparelho?.pendentes ?? [];

  if (pendentes.length && noAparelho && (await salvarEscolhasNaConta(usuarioId, somente(noAparelho.valor, pendentes)))) {
    pendentes = [];
  }

  const naConta = await lerEscolhasDaConta(usuarioId);
  if (naConta === undefined) return noAparelho?.valor ?? {};

  // As pendentes (mais novas que a conta) vencem.
  const juntas = { ...naConta, ...somente(noAparelho?.valor ?? {}, pendentes) };
  await guardarJson(chaveEscolhas(usuarioId), { valor: juntas, pendentes });
  return juntas;
}

/** Liga ou desliga o aviso de um evento. Guarda no aparelho na hora e tenta a conta. */
export async function salvarEscolha(usuarioId: string, eventoId: string, ligado: boolean): Promise<EscolhasPorEvento> {
  const noAparelho = (await lerJson<EscolhasGuardadas>(chaveEscolhas(usuarioId))) ?? { valor: {}, pendentes: [] };
  const valor = { ...noAparelho.valor, [eventoId]: ligado };
  const pendentes = Array.from(new Set([...noAparelho.pendentes, eventoId]));
  await guardarJson(chaveEscolhas(usuarioId), { valor, pendentes });

  if (await salvarEscolhasNaConta(usuarioId, { [eventoId]: ligado })) {
    // Relê: outra escolha pode ter mudado enquanto a internet respondia.
    const atual = (await lerJson<EscolhasGuardadas>(chaveEscolhas(usuarioId))) ?? { valor, pendentes };
    await guardarJson(chaveEscolhas(usuarioId), {
      valor: atual.valor,
      pendentes: atual.valor[eventoId] === ligado ? atual.pendentes.filter((id) => id !== eventoId) : atual.pendentes,
    });
  }
  return valor;
}

/** Apaga as escolhas guardadas no aparelho (ao sair ou excluir a conta). A conta continua com elas. */
export async function esquecerAvisosNoAparelho(usuarioId: string): Promise<void> {
  await AsyncStorage.multiRemove([chavePreferencias(usuarioId), chaveEscolhas(usuarioId)]);
}
