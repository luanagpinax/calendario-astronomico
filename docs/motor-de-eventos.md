# Motor de eventos

Tudo o que o app mostra sobre o céu sai de `src/services/astronomia/`, calculado no próprio celular com o [Astronomy Engine](https://github.com/cosinekitty/astronomy). Não precisa de internet nem de servidor.

## Como as telas usam

```ts
import { useEventosAstronomicos } from '@/hooks/useEventosAstronomicos';
import { formatarHorario, textosDoMotivo } from '@/services/astronomia';

const { data: eventos, isLoading } = useEventosAstronomicos(local, 2027);
```

- `eventosDoAno(local, ano)` devolve a lista do ano, em ordem de data, com fases da Lua, superluas, eclipses e chuvas de meteoros.
- `eventosNoPeriodo(local, inicio, fim, categorias)` faz o mesmo para qualquer período e filtra por categoria (as mesmas dos avisos).
- `buscarEventoPorId(id, local)` recalcula um evento só, para abrir o Detalhe do evento direto de um aviso. Os ids são fixos: `lua-cheia-2027-01-22`, `eclipse-sol-2027-02-06`, `chuva-geminidas-2027`.
- O hook guarda o resultado no TanStack Query: trocar de aba não recalcula, só mudar de local ou de ano. O ano inteiro leva cerca de 0,25 s no computador.

Cada evento traz `visibilidade`: se dá para ver no local, a qualidade (`otima`, `boa`, `fraca`, `nao-visivel`), o melhor horário e, quando algo atrapalha, um código de motivo. As frases em português dos motivos, das qualidades e das categorias estão em `textos.ts`.

## Datas

Tudo é `Date` em UTC. Para mostrar, use `formatarHorario(data, local.fuso)` e `formatarData(...)`; para agrupar por dia no calendário, `chaveDoDia(...)`. O ano do calendário vai da meia-noite de 1º de janeiro à meia-noite de 1º de janeiro seguinte no fuso do local.

## As regras de cada tipo

**Fases da Lua.** Horário exato das quatro fases. O melhor horário é o momento em que a Lua está mais alta depois do pôr do Sol (Sol abaixo de −6°), dentro de 12 horas para cada lado da fase. A Lua nova nunca é visível. `aparencia` diz o nome do dia a dia (crescente, gibosa...), a fração iluminada e de que lado fica a parte clara: no hemisfério sul, a crescente fica clara do lado esquerdo.

**Superluas e microluas.** Não existe definição oficial. Usamos a de Richard Nolle, a mais citada: a Lua cheia é superlua quando está nos 10% mais próximos da faixa entre o perigeu e o apogeu daquela volta da Lua; microlua é o mesmo do lado do apogeu. Em 2027 isso dá 2 superluas (22/01 e 20/02) e 3 microluas (19/06, 18/07 e 17/08, em UTC), como na lista de `eventos-2027.md`. A superlua troca o título da Lua cheia e entra na categoria "superluas".

**Eclipses.** Primeiro os eclipses do mundo todo; depois, para o Sol, o Astronomy Engine calcula o eclipse visto da cidade (tipo no local, quanto do Sol fica coberto, começo, máximo e fim). Um eclipse anular pode ser só parcial na sua cidade. Para a Lua, o eclipse é visível se a Lua estiver acima do horizonte em algum momento entre o começo e o fim. Eclipse do Sol sempre vem com `exigeProtecaoOcular`. Eclipse penumbral é marcado como "fraco": é só um escurecimento sutil.

**Chuvas de meteoros.** A tabela de `chuvasDeMeteoros/tabela2027.ts` vem do calendário 2027 da IMO, conferido com a AMS. Tem as 10 principais e 19 fracas (`principal: false`), que a tela pode esconder por padrão. Na noite do pico, o melhor horário é quando o radiante (o ponto de onde os meteoros parecem sair) está mais alto com o céu escuro (Sol abaixo de −12°).
- Radiante abaixo de 10°: não dá para ver.
- "Boa" exige radiante acima de 30°, pelo menos 10 meteoros por hora estimados e a Lua não atrapalhando (Lua mais de metade iluminada e acima do horizonte).
- Quando a fonte dá só o dia do pico, procuramos na noite que termina na manhã desse dia nas Américas.

**A tabela de chuvas precisa ser refeita todo ano** com o calendário novo da IMO (sai por volta de julho do ano anterior).

## Testes

`src/services/astronomia/__tests__/` confere os cálculos contra as fontes de `eventos-2027.md`: horários das fases (USNO) e dos eclipses (NASA) até 2 minutos, o eclipse de 06/02 com 84% do Sol coberto no Rio e anular em Punta del Este, os eclipses lunares visíveis ou não de São Paulo, as superluas e microluas e a coluna "Do Brasil" das chuvas de meteoros.
