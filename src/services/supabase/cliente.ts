/**
 * Conexão com o Supabase (login e sincronização).
 *
 * Em linguagem simples: o Supabase é o "servidor pronto" do app. Ele guarda
 * as contas e os dados de cada pessoa. O app fala com ele por este cliente.
 *
 * O endereço e a chave publicável vêm do arquivo .env (fora do Git).
 * A chave publicável foi feita para ir dentro do app e não dá acesso a tudo:
 * quem protege os dados são as regras de acesso (RLS) no Supabase.
 * Mesmo assim, ela fica no .env para cada ambiente ter a sua.
 */
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const endereco = process.env.EXPO_PUBLIC_SUPABASE_URL;
const chavePublicavel = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let cliente: SupabaseClient | null = null;

export class SupabaseNaoConfigurado extends Error {
  constructor() {
    super('Supabase não configurado: preencha EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY no .env');
    this.name = 'SupabaseNaoConfigurado';
  }
}

export function supabaseConfigurado(): boolean {
  return Boolean(endereco && chavePublicavel);
}

/** Devolve o cliente do Supabase, criando na primeira chamada. */
export function obterSupabase(): SupabaseClient {
  if (!endereco || !chavePublicavel) throw new SupabaseNaoConfigurado();

  if (!cliente) {
    cliente = createClient(endereco, chavePublicavel, {
      auth: {
        // A sessão fica guardada no aparelho: a pessoa não precisa entrar toda vez.
        storage: AsyncStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });

    // Renova a sessão só com o app aberto (recomendação do Supabase para React Native).
    if (Platform.OS !== 'web') {
      const clienteAtual = cliente;
      AppState.addEventListener('change', (estado) => {
        if (estado === 'active') clienteAtual.auth.startAutoRefresh();
        else clienteAtual.auth.stopAutoRefresh();
      });
    }
  }

  return cliente;
}
