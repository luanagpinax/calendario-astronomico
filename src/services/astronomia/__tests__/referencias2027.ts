/**
 * Horários oficiais de 2027 usados para conferir os cálculos.
 * Copiados de eventos-2027.md, que cita as fontes:
 * - Eclipses: NASA, "Eclipses During 2027" (https://eclipse.gsfc.nasa.gov/OH/OH2027.html)
 * - Fases da Lua: USNO, "Phases of the Moon 2027" (https://aa.usno.navy.mil/calculated/moon/phases?year=2027)
 * Todos em UTC. As tabelas oficiais arredondam para o minuto.
 */
import type { TipoDeEclipse } from '../eclipses';
import type { FaseDaLua } from '../fasesDaLua';

export const eclipsesNasa2027: { astro: 'sol' | 'lua'; tipo: TipoDeEclipse; maximoUtc: string }[] = [
  { astro: 'sol', tipo: 'anular', maximoUtc: '2027-02-06T15:59:36Z' },
  { astro: 'lua', tipo: 'penumbral', maximoUtc: '2027-02-20T23:13:00Z' },
  { astro: 'lua', tipo: 'penumbral', maximoUtc: '2027-07-18T16:03:00Z' },
  // A tabela da NASA dá "~10:07" para o máximo do eclipse total.
  { astro: 'sol', tipo: 'total', maximoUtc: '2027-08-02T10:07:00Z' },
  { astro: 'lua', tipo: 'penumbral', maximoUtc: '2027-08-17T07:14:00Z' },
];

/** [nova, quarto crescente, cheia, quarto minguante] por mês, como na tabela do USNO. */
export const fasesUsno2027: { fase: FaseDaLua; instanteUtc: string }[] = [
  ['nova', '2027-01-07T20:24Z'], ['quarto-crescente', '2027-01-15T20:34Z'], ['cheia', '2027-01-22T12:17Z'], ['quarto-minguante', '2027-01-29T10:55Z'],
  ['nova', '2027-02-06T15:56Z'], ['quarto-crescente', '2027-02-14T07:58Z'], ['cheia', '2027-02-20T23:23Z'], ['quarto-minguante', '2027-02-28T05:16Z'],
  ['nova', '2027-03-08T09:29Z'], ['quarto-crescente', '2027-03-15T16:25Z'], ['cheia', '2027-03-22T10:44Z'], ['quarto-minguante', '2027-03-30T00:54Z'],
  ['nova', '2027-04-06T23:51Z'], ['quarto-crescente', '2027-04-13T22:56Z'], ['cheia', '2027-04-20T22:27Z'], ['quarto-minguante', '2027-04-28T20:18Z'],
  ['nova', '2027-05-06T10:58Z'], ['quarto-crescente', '2027-05-13T04:44Z'], ['cheia', '2027-05-20T10:59Z'], ['quarto-minguante', '2027-05-28T13:58Z'],
  ['nova', '2027-06-04T19:40Z'], ['quarto-crescente', '2027-06-11T10:56Z'], ['cheia', '2027-06-19T00:44Z'], ['quarto-minguante', '2027-06-27T04:54Z'],
  ['nova', '2027-07-04T03:02Z'], ['quarto-crescente', '2027-07-10T18:39Z'], ['cheia', '2027-07-18T15:45Z'], ['quarto-minguante', '2027-07-26T16:55Z'],
  ['nova', '2027-08-02T10:05Z'], ['quarto-crescente', '2027-08-09T04:54Z'], ['cheia', '2027-08-17T07:29Z'], ['quarto-minguante', '2027-08-25T02:27Z'],
  ['nova', '2027-08-31T17:41Z'], ['quarto-crescente', '2027-09-07T18:31Z'], ['cheia', '2027-09-15T23:03Z'], ['quarto-minguante', '2027-09-23T10:20Z'],
  ['nova', '2027-09-30T02:36Z'], ['quarto-crescente', '2027-10-07T11:47Z'], ['cheia', '2027-10-15T13:47Z'], ['quarto-minguante', '2027-10-22T17:29Z'],
  ['nova', '2027-10-29T13:36Z'], ['quarto-crescente', '2027-11-06T08:00Z'], ['cheia', '2027-11-14T03:26Z'], ['quarto-minguante', '2027-11-21T00:48Z'],
  ['nova', '2027-11-28T03:24Z'], ['quarto-crescente', '2027-12-06T05:22Z'], ['cheia', '2027-12-13T16:09Z'], ['quarto-minguante', '2027-12-20T09:11Z'],
  ['nova', '2027-12-27T20:12Z'],
].map(([fase, instanteUtc]) => ({ fase: fase as FaseDaLua, instanteUtc: instanteUtc as string }));
