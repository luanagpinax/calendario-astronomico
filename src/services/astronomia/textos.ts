/**
 * Textos em português que o motor de eventos oferece aos ViewModels.
 * Os services devolvem códigos; estas funções transformam em frase.
 */
import type { TipoDeEclipse } from './eclipses';
import type { FaseDaLua, NomeDaFase } from './fasesDaLua';
import type { TamanhoDaLuaCheia } from './superluas';
import type { Categoria, MotivoDaVisibilidade, QualidadeDaVisibilidade } from './tipos';

const titulosDasFases: Record<FaseDaLua, string> = {
  nova: 'Lua nova',
  'quarto-crescente': 'Quarto crescente',
  cheia: 'Lua cheia',
  'quarto-minguante': 'Quarto minguante',
};

export function tituloDaFase(fase: FaseDaLua, tamanho: TamanhoDaLuaCheia | null): string {
  if (tamanho === 'superlua') return 'Superlua';
  if (tamanho === 'microlua') return 'Microlua';
  return titulosDasFases[fase];
}

export const nomesDasFases: Record<NomeDaFase, string> = {
  nova: 'Lua nova',
  crescente: 'Lua crescente',
  'quarto-crescente': 'Quarto crescente',
  'gibosa-crescente': 'Crescente gibosa',
  cheia: 'Lua cheia',
  'gibosa-minguante': 'Minguante gibosa',
  'quarto-minguante': 'Quarto minguante',
  minguante: 'Lua minguante',
};

const nomesDosEclipses: Record<TipoDeEclipse, string> = {
  penumbral: 'penumbral',
  parcial: 'parcial',
  anular: 'anular',
  total: 'total',
};

export function tituloDoEclipse(astro: 'sol' | 'lua', tipo: TipoDeEclipse): string {
  return `Eclipse ${astro === 'sol' ? 'solar' : 'lunar'} ${nomesDosEclipses[tipo]}`;
}

export const nomesDasCategorias: Record<Categoria, string> = {
  'fases-da-lua': 'Fases da Lua',
  superluas: 'Superluas',
  eclipses: 'Eclipses',
  'chuvas-de-meteoros': 'Chuvas de meteoros',
};

export const textosDaQualidade: Record<QualidadeDaVisibilidade, string> = {
  otima: 'Ótimo para ver',
  boa: 'Bom para ver',
  fraca: 'Difícil de ver',
  'nao-visivel': 'Não dá para ver daqui',
};

export const textosDoMotivo: Record<MotivoDaVisibilidade, string> = {
  'lua-nova': 'Na Lua nova, a Lua não aparece no céu.',
  'abaixo-do-horizonte': 'Acontece com o astro abaixo do horizonte na sua cidade.',
  'radiante-baixo': 'Os meteoros vêm de um ponto baixo no céu da sua cidade.',
  'lua-atrapalha': 'A Lua clara apaga os meteoros mais fracos.',
  'poucos-meteoros': 'É uma chuva fraca, com poucos meteoros por hora.',
  'fora-da-faixa-do-eclipse': 'O eclipse não passa pela sua cidade.',
  'sem-ceu-escuro': 'O céu não fica escuro o bastante nesta data.',
  'so-de-dia': 'Só aparece com o céu ainda claro.',
};
