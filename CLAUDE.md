# Estrelário

App Android de calendário astronômico: mostra o que vai acontecer no céu da cidade da pessoa e avisa antes.
Para qualquer pessoa, não só entusiastas. Prioridade: simples, fácil e rápido.

Estado: definição aprovada em 27/12/2026. Nenhum código do app ainda (o `index.html` é um esqueleto vazio de 2024).
O repositório no GitHub ainda se chama `calendario-astronomico`.

## Primeira versão

- Localização por GPS ou cidade digitada
- Lista de eclipses, superluas, fases da Lua e chuvas de meteoros
- Para cada evento: se é visível na localização da pessoa e o melhor horário
- Alertas configuráveis
- Login

Fora por enquanto: mapa do céu, realidade aumentada, assinatura, iPhone.

## Tecnologias

- React Native + Expo + TypeScript
- Astronomy Engine: cálculo de eclipses e Lua no próprio aparelho
- Chuvas de meteoros: tabela anual mantida no projeto, com a fonte anotada
- Supabase: login e sincronização
- Alertas: notificações locais agendadas no aparelho

## Decisões

- Totalmente grátis no lançamento. Assinatura só em um segundo momento.
- Sugestão a confirmar: ver eventos sem conta e pedir login só para sincronizar alertas e favoritos.
- Nome "Estrelário" (checagem de 28/12/2026, preliminar, não é parecer jurídico):
  - Google Play: nenhum app com esse nome, com ou sem acento.
  - INPI: nenhum registro ou pedido nas classes 9 (software/apps) e 42 (serviços de tecnologia).
  - Risco: a EDISCA tem "Estrelário" registrado na classe 41 (educação e entretenimento), em vigor até 07/05/2029, e pode se opor por afinidade. Há também um pedido de outra pessoa na classe 43 (restaurantes e hotéis), em análise.
  - Antes de investir na marca (logo, domínio, divulgação), consultar um profissional de marcas.

## Dados astronômicos de 2027

- Lista completa com fontes em `eventos-2027.md`: 18 chuvas de meteoros (IMO, conferida com a AMS), 5 eclipses (NASA), 2 superluas, fases da Lua (USNO), estações e eventos dos planetas.
- Destaque para o Brasil: eclipse solar anular de 06/02/2027, parcial em quase todo o país por volta das 13h (Brasília).
- Em dúvida: se o anel do eclipse é visto no extremo sul do RS; horário do afélio sem fonte oficial; conjunções de planetas com uma fonte só (Star Walk); IMO e AMS dão picos diferentes para algumas chuvas (usar a IMO como referência).

## Regras

- Falar em português do Brasil. Textos do app também em português.
- Luana trabalha sozinha, com experiência em front-end e pouca em backend: explicar as decisões de backend em linguagem simples.
- Datas e horários: guardar em UTC e exibir no fuso da localização escolhida.
- Conferir cálculos astronômicos contra uma fonte confiável (ex.: NASA) antes de considerá-los prontos.
- Nunca colocar chaves ou senhas no repositório.

## Publicação

Contas pessoais do Google Play criadas após 13/11/2023 exigem teste fechado com 12 pessoas por 14 dias seguidos.

## Pendências

- Decidir se mantém o nome "Estrelário" depois de consultar um profissional sobre o risco da classe 41
- Confirmar a regra de uso sem login
