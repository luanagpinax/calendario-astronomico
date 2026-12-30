/** Textos dos avisos, iguais aos do protótipo Planetário. */
import type { Antecedencia, TipoDeEvento } from './tipos';

export const rotuloDaAntecedencia: Record<Antecedencia, string> = {
  na_hora: 'Na hora',
  '1_hora': '1 hora antes',
  '1_dia': '1 dia antes',
  '1_semana': '1 semana antes',
};

export const rotuloDoTipo: Record<TipoDeEvento, string> = {
  eclipses: 'Eclipses',
  superluas: 'Superluas',
  'fases-da-lua': 'Fases da Lua',
  'chuvas-de-meteoros': 'Chuvas de meteoros',
};
