/**
 * Model da lista de cidades: busca pelo nome e cidade mais próxima de um ponto.
 *
 * A lista dos 5.571 municípios do IBGE vai dentro do app (dados/municipios.json,
 * fonte em dados/FONTE.md). Assim a busca funciona sem internet, na hora,
 * e sem depender de serviço pago ou chave de acesso.
 */
import dados from './dados/municipios.json';
import type { Cidade } from './tipos';

type LinhaDaLista = [nome: string, uf: string, latitude: number, longitude: number, fuso: number, capital: number];

interface CidadeIndexada extends Cidade {
  /** Nome sem acentos e em minúsculas, para comparar com o que foi digitado. */
  chave: string;
  /** Início de cada palavra do nome, na chave ("sao jose dos campos" → 0, 4, 9, 13). */
  palavras: number[];
}

/** Tira acentos, deixa em minúsculas e junta espaços: "  São  José " → "sao jose". */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const siglasDosEstados = new Set([
  'ac', 'al', 'ap', 'am', 'ba', 'ce', 'df', 'es', 'go', 'ma', 'mt', 'ms', 'mg', 'pa',
  'pb', 'pr', 'pe', 'pi', 'rj', 'rn', 'rs', 'ro', 'rr', 'sc', 'sp', 'se', 'to',
]);

let indice: CidadeIndexada[] | null = null;

/** Monta a lista na primeira busca, para não pesar na abertura do app. */
function obterIndice(): CidadeIndexada[] {
  if (!indice) {
    const { fusos, cidades } = dados as { fusos: string[]; cidades: LinhaDaLista[] };
    indice = cidades.map(([nome, uf, latitude, longitude, fuso, capital]) => {
      const chave = normalizar(nome);
      const palavras = [0];
      for (let i = 1; i < chave.length; i++) if (chave[i - 1] === ' ') palavras.push(i);
      return { nome, uf, latitude, longitude, fuso: fusos[fuso], capital: capital === 1, chave, palavras };
    });
  }
  return indice;
}

function paraCidade({ chave: _chave, palavras: _palavras, ...cidade }: CidadeIndexada): Cidade {
  return cidade;
}

/** "recife pe", "Recife, PE" e "recife - pe" viram { nome: "recife", uf: "pe" }. */
function separarEstado(busca: string): { nome: string; uf?: string } {
  const partes = busca.split(' ');
  const ultima = partes[partes.length - 1];
  if (partes.length > 1 && siglasDosEstados.has(ultima)) return { nome: partes.slice(0, -1).join(' '), uf: ultima };
  return { nome: busca };
}

/** Quanto menor, melhor. Infinity quando a cidade não serve. */
function pontuar(cidade: CidadeIndexada, nome: string): number {
  if (cidade.chave === nome) return 0;
  if (cidade.chave.startsWith(nome)) return 1;
  if (cidade.palavras.some((inicio) => cidade.chave.startsWith(nome, inicio))) return 2;
  if (nome.length >= 3 && cidade.chave.includes(nome)) return 3;
  return Infinity;
}

export const minimoDeLetrasParaBuscar = 2;

/**
 * Cidades cujo nome combina com o que a pessoa digitou, as mais prováveis primeiro:
 * nome igual, nome que começa assim, uma palavra que começa assim e, por último,
 * nome que contém o trecho. No empate, capitais primeiro e depois ordem alfabética.
 */
export function buscarCidades(texto: string, limite = 20): Cidade[] {
  const { nome, uf } = separarEstado(normalizar(texto));
  if (nome.length < minimoDeLetrasParaBuscar) return [];

  const encontradas: { cidade: CidadeIndexada; pontos: number }[] = [];
  for (const cidade of obterIndice()) {
    if (uf && cidade.uf.toLowerCase() !== uf) continue;
    const pontos = pontuar(cidade, nome);
    if (pontos !== Infinity) encontradas.push({ cidade, pontos });
  }

  return encontradas
    .sort(
      (a, b) =>
        a.pontos - b.pontos ||
        Number(b.cidade.capital) - Number(a.cidade.capital) ||
        a.cidade.chave.localeCompare(b.cidade.chave) ||
        a.cidade.uf.localeCompare(b.cidade.uf),
    )
    .slice(0, limite)
    .map(({ cidade }) => paraCidade(cidade));
}

/** Distância em km entre dois pontos da Terra (fórmula de haversine). */
export function distanciaEmKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const raio = 6371;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * raio * Math.asin(Math.sqrt(a));
}

/** Município com a sede mais perto do ponto, e a distância até ela. */
export function cidadeMaisProxima(latitude: number, longitude: number): { cidade: Cidade; distanciaKm: number } {
  let melhor: CidadeIndexada = obterIndice()[0];
  let menor = Infinity;
  for (const cidade of obterIndice()) {
    const d = distanciaEmKm(latitude, longitude, cidade.latitude, cidade.longitude);
    if (d < menor) {
      menor = d;
      melhor = cidade;
    }
  }
  return { cidade: paraCidade(melhor), distanciaKm: menor };
}

/** "Campinas, SP": o nome que vai para a tela e para a conta. */
export function nomeDaCidade(cidade: Pick<Cidade, 'nome' | 'uf'>): string {
  return `${cidade.nome}, ${cidade.uf}`;
}
