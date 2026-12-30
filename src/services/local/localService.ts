/**
 * Model do local escolhido: guardar e ler o local da conta.
 *
 * Em linguagem simples: o local fica em dois lugares.
 * - No aparelho (AsyncStorage), para o app abrir direto no céu certo, mesmo sem internet.
 * - Na conta, no Supabase (tabela de perfis), para a pessoa achar o mesmo local
 *   ao entrar em outro celular.
 * Se a internet falhar na hora de salvar, o local fica marcado como pendente
 * no aparelho e vai para a conta na próxima vez que o app abrir.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { obterSupabase, supabaseConfigurado } from '../supabase/cliente';
import { fusoValido } from './fuso';
import type { LocalEscolhido } from './tipos';

/**
 * Onde o local fica no banco. Combinado com a tarefa que prepara o banco:
 * uma linha por pessoa em "perfis" (id = id da conta), com estas colunas.
 */
const tabela = 'perfis';
const colunas = {
  nome: 'local_nome',
  latitude: 'local_latitude',
  longitude: 'local_longitude',
  fuso: 'local_fuso',
  atualizadoEm: 'local_atualizado_em',
} as const;

interface LocalGuardado {
  local: LocalEscolhido;
  /** true quando ainda não deu para salvar na conta. */
  pendente: boolean;
}

const chaveNoAparelho = (usuarioId: string) => `estrelario:local:${usuarioId}`;

/** Confere se o que veio do aparelho ou do banco é um local completo e usável. */
export function localValido(valor: unknown): valor is LocalEscolhido {
  if (!valor || typeof valor !== 'object') return false;
  const { nome, latitude, longitude, fuso } = valor as Record<string, unknown>;
  return (
    typeof nome === 'string' &&
    nome.length > 0 &&
    typeof latitude === 'number' &&
    Math.abs(latitude) <= 90 &&
    typeof longitude === 'number' &&
    Math.abs(longitude) <= 180 &&
    typeof fuso === 'string' &&
    fusoValido(fuso)
  );
}

async function lerDoAparelho(usuarioId: string): Promise<LocalGuardado | null> {
  try {
    const texto = await AsyncStorage.getItem(chaveNoAparelho(usuarioId));
    if (!texto) return null;
    const guardado = JSON.parse(texto) as LocalGuardado;
    return localValido(guardado.local) ? guardado : null;
  } catch {
    return null;
  }
}

async function guardarNoAparelho(usuarioId: string, guardado: LocalGuardado): Promise<void> {
  await AsyncStorage.setItem(chaveNoAparelho(usuarioId), JSON.stringify(guardado));
}

/** Lê o local da conta no Supabase. undefined quando não deu para perguntar (sem internet ou sem Supabase). */
async function lerDaConta(usuarioId: string): Promise<LocalEscolhido | null | undefined> {
  if (!supabaseConfigurado()) return undefined;
  try {
    const { data, error } = await obterSupabase()
      .from(tabela)
      .select(`${colunas.nome}, ${colunas.latitude}, ${colunas.longitude}, ${colunas.fuso}`)
      .eq('id', usuarioId)
      .maybeSingle();
    if (error) return undefined;
    if (!data) return null;
    const linha = data as Record<string, unknown>;
    const local = {
      nome: linha[colunas.nome],
      latitude: linha[colunas.latitude],
      longitude: linha[colunas.longitude],
      fuso: linha[colunas.fuso],
    };
    return localValido(local) ? local : null;
  } catch {
    return undefined;
  }
}

/** Salva o local na conta. Devolve false se não deu (sem internet ou sem Supabase). */
async function salvarNaConta(usuarioId: string, local: LocalEscolhido): Promise<boolean> {
  if (!supabaseConfigurado()) return false;
  try {
    const { error } = await obterSupabase()
      .from(tabela)
      .upsert({
        id: usuarioId,
        [colunas.nome]: local.nome,
        [colunas.latitude]: local.latitude,
        [colunas.longitude]: local.longitude,
        [colunas.fuso]: local.fuso,
        [colunas.atualizadoEm]: new Date().toISOString(),
      });
    return !error;
  } catch {
    return false;
  }
}

/**
 * Guarda o local escolhido: primeiro no aparelho (na hora), depois na conta.
 * Nunca falha para a pessoa: se a conta não responder, tenta de novo depois.
 */
export async function salvarLocal(usuarioId: string, local: LocalEscolhido): Promise<void> {
  await guardarNoAparelho(usuarioId, { local, pendente: true });
  if (await salvarNaConta(usuarioId, local)) {
    await guardarNoAparelho(usuarioId, { local, pendente: false });
  }
}

/**
 * Local da conta, ou null se a pessoa ainda não escolheu.
 * Ordem: um local pendente no aparelho (escolhido por último) vence e é enviado
 * para a conta; depois vale o da conta; sem resposta da conta, vale o do aparelho.
 */
export async function carregarLocal(usuarioId: string): Promise<LocalEscolhido | null> {
  const noAparelho = await lerDoAparelho(usuarioId);

  if (noAparelho?.pendente) {
    if (await salvarNaConta(usuarioId, noAparelho.local)) {
      await guardarNoAparelho(usuarioId, { local: noAparelho.local, pendente: false });
    }
    return noAparelho.local;
  }

  const naConta = await lerDaConta(usuarioId);
  if (naConta === undefined) return noAparelho?.local ?? null;
  if (naConta) await guardarNoAparelho(usuarioId, { local: naConta, pendente: false });
  return naConta;
}

/** Apaga o local guardado no aparelho (ao sair da conta ou excluir a conta). */
export async function esquecerLocalNoAparelho(usuarioId: string): Promise<void> {
  await AsyncStorage.removeItem(chaveNoAparelho(usuarioId));
}
