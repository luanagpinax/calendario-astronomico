/**
 * Tipos das tabelas do Supabase, no formato que o supabase-js entende.
 *
 * Espelham a migração supabase/migrations/20261230030107_estrutura_inicial.sql.
 * Depois que o projeto existir, dá para gerar este arquivo sozinho com:
 *   npx supabase gen types typescript --linked > src/services/supabase/banco.types.ts
 *
 * Uso: createClient<Banco>(...) passa a conferir nomes de colunas e valores.
 */

export type AntecedenciaAviso = 'na_hora' | '1_hora' | '1_dia' | '1_semana';

export interface Banco {
  public: {
    Tables: {
      perfis: {
        Row: {
          id: string;
          nome: string | null;
          criado_em: string;
          atualizado_em: string;
        };
        /** Criado sozinho pelo banco quando a conta nasce; o app não insere. */
        Insert: never;
        Update: {
          nome?: string | null;
        };
        Relationships: [];
      };
      locais_escolhidos: {
        Row: {
          usuario_id: string;
          nome: string;
          /** Arredondada para 2 casas (cerca de 1 km) ao salvar. */
          latitude: number;
          /** Arredondada para 2 casas (cerca de 1 km) ao salvar. */
          longitude: number;
          /** Fuso IANA, como "America/Sao_Paulo". */
          fuso: string;
          atualizado_em: string;
        };
        Insert: {
          usuario_id: string;
          nome: string;
          latitude: number;
          longitude: number;
          fuso: string;
        };
        Update: {
          nome?: string;
          latitude?: number;
          longitude?: number;
          fuso?: string;
        };
        Relationships: [];
      };
      preferencias_avisos: {
        Row: {
          usuario_id: string;
          antecedencia: AntecedenciaAviso;
          avisar_eclipses: boolean;
          avisar_superluas: boolean;
          avisar_fases_lua: boolean;
          avisar_chuvas_meteoros: boolean;
          atualizado_em: string;
        };
        Insert: {
          usuario_id: string;
          antecedencia?: AntecedenciaAviso;
          avisar_eclipses?: boolean;
          avisar_superluas?: boolean;
          avisar_fases_lua?: boolean;
          avisar_chuvas_meteoros?: boolean;
        };
        Update: {
          antecedencia?: AntecedenciaAviso;
          avisar_eclipses?: boolean;
          avisar_superluas?: boolean;
          avisar_fases_lua?: boolean;
          avisar_chuvas_meteoros?: boolean;
        };
        Relationships: [];
      };
      avisos_por_evento: {
        Row: {
          usuario_id: string;
          /** Identificador do evento calculado no app: tipo-AAAA-MM-DD, em minúsculas. */
          evento_id: string;
          /** true: aviso ligado. false: desligado de propósito, mesmo com o tipo ligado. */
          ligado: boolean;
          criado_em: string;
          atualizado_em: string;
        };
        Insert: {
          usuario_id: string;
          evento_id: string;
          ligado?: boolean;
        };
        Update: {
          ligado?: boolean;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      /** Apaga a conta de quem chama e todos os dados dela. Depois, sair da conta. */
      excluir_minha_conta: { Args: Record<string, never>; Returns: undefined };
    };
    Enums: {
      antecedencia_aviso: AntecedenciaAviso;
    };
    CompositeTypes: Record<string, never>;
  };
}
