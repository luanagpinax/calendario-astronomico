/**
 * Caminho SVG da parte clara da Lua.
 *
 * @param fracaoIluminada de 0 (nova) a 1 (cheia)
 * @param lado de que lado fica a parte clara para quem olha do local
 *   (no hemisfério sul, a crescente fica clara do lado esquerdo)
 * @returns o "d" do caminho, ou '' quando a Lua está praticamente nova
 */
export function caminhoDaParteClara(fracaoIluminada: number, lado: 'esquerda' | 'direita', cx: number, cy: number, r: number): string {
  const k = Math.max(0, Math.min(1, fracaoIluminada));
  if (k < 0.01) return '';
  if (k > 0.99) {
    return `M${cx},${cy - r} A${r},${r} 0 1 1 ${cx},${cy + r} A${r},${r} 0 1 1 ${cx},${cy - r}Z`;
  }
  const direita = lado === 'direita';
  const rx = Math.abs(1 - 2 * k) * r;
  const crescente = k < 0.5; // menos da metade iluminada: o terminador curva para o lado claro
  const borda = direita ? 1 : 0;
  const terminador = direita ? (crescente ? 0 : 1) : crescente ? 1 : 0;
  return `M${cx},${cy - r} A${r},${r} 0 0 ${borda} ${cx},${cy + r} A${rx.toFixed(2)},${r} 0 0 ${terminador} ${cx},${cy - r}Z`;
}
