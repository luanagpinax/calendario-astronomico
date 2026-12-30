/**
 * Model do GPS: permissão, posição do aparelho e o local que ela representa.
 *
 * Decisão da Luana (30/12/2026): guardar a posição arredondada para cerca de 1 km.
 * O app só pede a localização aproximada (app.json bloqueia a precisa), e a posição
 * é arredondada para duas casas decimais: precisão de sobra para saber o que aparece
 * no céu, sem guardar o endereço exato da pessoa.
 */
import * as Location from 'expo-location';

import { cidadeMaisProxima, nomeDaCidade } from './cidades';
import { fusoDoAparelho } from './fuso';
import { ErroDeLocalizacao, type LocalEscolhido } from './tipos';

export type SituacaoDaPermissao = 'concedida' | 'perguntar' | 'bloqueada';

/** Se a sede mais próxima está mais longe que isso, a pessoa provavelmente está fora do Brasil. */
const distanciaMaximaParaCidadeKm = 80;
/** Uma posição guardada pelo aparelho nos últimos 10 minutos serve: é bem mais rápido. */
const idadeMaximaDaPosicaoMs = 10 * 60 * 1000;
const tempoMaximoParaAcharMs = 20 * 1000;

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/** Situação da permissão sem perguntar nada à pessoa. */
export async function situacaoDaPermissao(): Promise<SituacaoDaPermissao> {
  const { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
  if (granted) return 'concedida';
  return canAskAgain ? 'perguntar' : 'bloqueada';
}

/** Mostra o pedido do Android. Lança ErroDeLocalizacao se a pessoa disser não. */
export async function pedirPermissao(): Promise<void> {
  const { granted, canAskAgain } = await Location.requestForegroundPermissionsAsync();
  if (granted) return;
  throw new ErroDeLocalizacao(canAskAgain ? 'permissao-negada' : 'permissao-bloqueada');
}

function comPrazo<T>(promessa: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolver, rejeitar) => {
    const prazo = setTimeout(() => rejeitar(new ErroDeLocalizacao('demorou')), ms);
    promessa.then(
      (valor) => {
        clearTimeout(prazo);
        resolver(valor);
      },
      (erro) => {
        clearTimeout(prazo);
        rejeitar(erro);
      },
    );
  });
}

/** Posição do aparelho. Pede para ligar a localização se ela estiver desligada. */
export async function lerPosicao(): Promise<{ latitude: number; longitude: number }> {
  try {
    if (!(await Location.hasServicesEnabledAsync())) {
      // Mostra o aviso do Android para ligar a localização. Se a pessoa recusar, cai no catch.
      await Location.enableNetworkProviderAsync().catch(() => {
        throw new ErroDeLocalizacao('gps-desligado');
      });
    }

    const recente = await Location.getLastKnownPositionAsync({ maxAge: idadeMaximaDaPosicaoMs });
    const posicao =
      recente ??
      (await comPrazo(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }), tempoMaximoParaAcharMs));
    return { latitude: posicao.coords.latitude, longitude: posicao.coords.longitude };
  } catch (erro) {
    if (erro instanceof ErroDeLocalizacao) throw erro;
    const mensagem = erro instanceof Error ? erro.message : String(erro);
    if (/location (services|provider).*(disabled|unavailable)/i.test(mensagem)) {
      throw new ErroDeLocalizacao('gps-desligado', mensagem);
    }
    throw new ErroDeLocalizacao('desconhecido', mensagem);
  }
}

/** O que o endereço do Android diz sobre o ponto (pode faltar sem internet). */
export interface Endereco {
  cidade?: string | null;
  regiao?: string | null;
  pais?: string | null;
  codigoDoPais?: string | null;
}

/**
 * Decide o local a partir das coordenadas. No Brasil, usa o município mais próximo
 * (nome e fuso da lista do IBGE). Fora do Brasil, usa o nome do endereço e o fuso do aparelho.
 */
export function localDasCoordenadas(
  latitude: number,
  longitude: number,
  endereco?: Endereco,
  fusoAtual: string = fusoDoAparelho(),
): LocalEscolhido {
  const posicao = { latitude: arredondar(latitude), longitude: arredondar(longitude) };
  const foraDoBrasil = endereco?.codigoDoPais ? endereco.codigoDoPais.toUpperCase() !== 'BR' : undefined;
  const { cidade, distanciaKm } = cidadeMaisProxima(latitude, longitude);

  if (foraDoBrasil === false || (foraDoBrasil === undefined && distanciaKm <= distanciaMaximaParaCidadeKm)) {
    return { nome: nomeDaCidade(cidade), fuso: cidade.fuso, ...posicao };
  }

  const lugar = endereco?.cidade ?? endereco?.regiao;
  const nome = lugar && endereco?.pais ? `${lugar}, ${endereco.pais}` : (lugar ?? endereco?.pais ?? 'Minha localização');
  return { nome, fuso: fusoAtual, ...posicao };
}

/** Pega o endereço do ponto, se o Android conseguir. Sem internet, devolve undefined. */
async function lerEndereco(latitude: number, longitude: number): Promise<Endereco | undefined> {
  try {
    const [primeiro] = await comPrazo(Location.reverseGeocodeAsync({ latitude, longitude }), 8000);
    if (!primeiro) return undefined;
    return {
      cidade: primeiro.city ?? primeiro.subregion,
      regiao: primeiro.region,
      pais: primeiro.country,
      codigoDoPais: primeiro.isoCountryCode,
    };
  } catch {
    return undefined;
  }
}

/** Posição atual do aparelho já transformada em local. A permissão precisa estar concedida. */
export async function localPeloGps(): Promise<LocalEscolhido> {
  const { latitude, longitude } = await lerPosicao();
  const endereco = await lerEndereco(latitude, longitude);
  return localDasCoordenadas(latitude, longitude, endereco);
}
