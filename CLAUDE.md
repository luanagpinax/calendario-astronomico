# Estrelário

App Android de calendário astronômico: mostra o que vai acontecer no céu da cidade da pessoa e avisa antes.
Para qualquer pessoa, não só entusiastas. Prioridade: simples, fácil e rápido.

Estado: definição aprovada em 27/12/2026. Base do app em Expo criada em 30/12/2026 (estrutura, tema, rotas e testes). Fluxo de conta completo no código em 30/12/2026 (abertura, entrar, criar conta, Google, esqueci a senha, senha nova, sessão salva), ainda sem Supabase e Google configurados. Telas Início, Calendário e Detalhe do evento feitas em 30/12/2026 sobre o motor de eventos. O `index.html` da raiz é um esqueleto antigo de 2024, fora do app.
O repositório no GitHub ainda se chama `calendario-astronomico`.

## Primeira versão

- Localização por GPS ou cidade digitada
- Lista de eclipses, superluas, fases da Lua e chuvas de meteoros
- Para cada evento: se é visível na localização da pessoa e o melhor horário
- Alertas configuráveis
- Login obrigatório, com Google ou e-mail e senha

Fora por enquanto: mapa do céu, realidade aumentada, assinatura, iPhone.

## Tecnologias

- React Native + Expo + TypeScript
- Astronomy Engine: cálculo de eclipses e Lua no próprio aparelho
- Chuvas de meteoros: tabela anual mantida no projeto, com a fonte anotada
- Supabase: login e sincronização
- Alertas: notificações locais agendadas no aparelho
- Expo Router para as rotas (decisão da Luana, 30/12/2026)
- Zustand para o estado do app e TanStack Query para os dados do Supabase (30/12/2026)
- Estilo com StyleSheet do React Native, organizado como Sass + BEM, sempre com os tokens do `DESIGN.md` (30/12/2026)
- Jest (preset `jest-expo`) para conferir os cálculos de eclipses e fases da Lua contra a NASA e o USNO (30/12/2026)
- Busca de cidade com a lista dos 5.571 municípios do IBGE dentro do app (`src/services/local/dados/`, fonte em `FONTE.md`): funciona sem internet, sem chave e sem custo. Fuso de cada cidade pela Lei 12.876/2013 (30/12/2026)

## Arquitetura

Decidida pela Luana em 30/12/2026. Estudo completo, com exemplo da tela de login: `docs/arquitetura.md`.

- MVVM: `services/` é o Model (Supabase, login, cálculos), `pages/<tela>/use<Tela>.ts` é o ViewModel, `pages/<tela>/<Tela>Page.tsx` com `<Tela>Page.styles.ts` é a View.
- `src/app/`: rotas do Expo Router, cada uma só reexporta a tela de `src/pages/`.
- `src/pages/`: uma pasta por tela ou fluxo (ex.: `login/` com `LoginPage.tsx`, `LoginPage.styles.ts`, `useLogin.ts`).
- `src/components/global/`: design system (Botao, Campo, Texto...). `src/components/shared/`: componentes reutilizados em mais de uma tela (Domo...).
- `src/hooks/`: hooks usados por várias telas (sessão em Zustand, fontes). `src/services/`: dados e regras. `src/theme/`: tokens e mixins.
- Estilos em BEM: chaves `'bloco'`, `'bloco__elemento'`, `'bloco--modificador'`; tokens no lugar de valores soltos; mixins de `@/theme/mixins` no lugar de `@include`.
- Login obrigatório feito com rotas protegidas: sem conta, só Abrir, Entrar e Criar conta; com conta e sem local, Escolher local; depois, as abas Início, Calendário, Avisos, Ajustes e o Detalhe do evento.
- Chaves do Supabase só no `.env` (modelo em `.env.example`), nunca no Git.
- Tablet (30/12/2026): em janelas de 600 dp ou mais, a barra de abas vira o trilho lateral do Material 3 (`src/hooks/useClasseDaJanela.ts`, pela largura da janela). O Domo mede a própria largura. Última auditoria do Impeccable em `docs/auditoria-impeccable.md` (16/20).
- Telas do céu (30/12/2026): o Domo mostra o astro onde ele está de verdade no céu do local e a cor do céu pela altura do Sol; só a cobertura do Sol no eclipse é simulada, e a tela diz isso. O destaque do Início é o próximo evento visível daqui que não é fase comum da Lua. Chuvas de meteoros fracas ficam fora das listas.
- Motor de eventos em `src/services/astronomia/` (regras em `docs/motor-de-eventos.md`): superlua pela regra de Nolle (10% mais próximos da faixa perigeu–apogeu); chuva de meteoros "boa" com radiante acima de 30°, 10 ou mais meteoros por hora e sem Lua clara; tabela de chuvas refeita todo ano com a IMO (30/12/2026).

## Banco de dados

Desenhado em 30/12/2026. Projeto do Supabase "Estrelário" criado em 30/12/2026 na organização Pina Dev (plano grátis, região São Paulo, ref `wanfjcejmomzsekvknuq`), com a migração inicial aplicada. O projeto Supabase "Viaggiare" é de outro app e não deve ser usado. Explicação simples: `docs/banco-de-dados.md`. SQL em `supabase/migrations/`, testes em `supabase/tests/`, tipos em `src/services/supabase/banco.types.ts`.

- Tabelas: `perfis` (nome), `locais_escolhidos` (um local por conta), `preferencias_avisos` (antecedência e tipos que entram sozinhos), `avisos_por_evento` (ligado ou desligado evento por evento). Os eventos não ficam no banco.
- Regras de acesso (RLS) em todas as tabelas: cada pessoa só vê e muda as próprias linhas; sem conta, nada.
- Conta nova ganha perfil e preferências sozinha (padrões do protótipo: 1 dia antes; eclipses, superluas e chuvas ligados; fases da Lua desligadas).
- Local guardado arredondado para cerca de 1 km (2 casas decimais) (Luana, 30/12/2026).
- Excluir conta: `rpc('excluir_minha_conta')` apaga a conta e, em cascata, todos os dados. Toda tabela nova com dados da pessoa precisa de `on delete cascade` e RLS.
- Identificador de evento: `tipo-AAAA-MM-DD` em minúsculas, a combinar com os cálculos.

## Decisões

- Totalmente grátis no lançamento. Assinatura só em um segundo momento.
- Login obrigatório antes de qualquer informação, com Google ou e-mail e senha; o mesmo e-mail é a mesma conta (Luana, 28/12/2026).
- Como o login funciona (30/12/2026, detalhes em `docs/arquitetura.md`): Google pela janela do próprio Google com o Supabase, sem biblioteca nativa; confirmação de e-mail ligada no Supabase, que junta as contas com o mesmo e-mail; senha com pelo menos 8 caracteres; Esqueci a senha manda um link que abre a tela Senha nova no app.
- Local por GPS: o app pede só a localização aproximada e guarda a posição arredondada para cerca de 1 km, nunca a exata (Luana, 30/12/2026). Na Play, conta como "local aproximado".
- O local fica no aparelho e na conta (Supabase, tabela `locais_escolhidos`, do PR #27), e os horários saem no fuso dele.
- Ajustes (30/12/2026): Céu projetado (leva a Trocar local), fuso, nome e e-mail, forma de entrar (Google, e-mail e senha ou os dois), Sair da conta e Excluir conta, cada um com confirmação numa folha. Sair e Excluir apagam do celular o local guardado e os avisos agendados. Excluir chama a função `excluir_minha_conta` do banco, que apaga a conta e todos os dados dela (exigência da Google Play).
- O código do app é feito por tarefas do canal stella-dev, que entregam PRs para a Luana fazer merge (30/12/2026). Nada vai direto para a `main`.
- Design: direção "Planetário" (`DESIGN.md`, `PRODUCT.md`, pasta `design/`). Usar a skill Impeccable em todo o desenvolvimento (pedido da Luana, 30/12/2026).
- Como os avisos funcionam (30/12/2026, detalhes em `docs/arquitetura.md`): notificações locais agendadas no aparelho (expo-notifications, canal "Avisos de eventos"), no fuso do local escolhido; o aviso antecede o melhor horário no local; ligado tarde demais para a antecedência, avisa na hora do evento; até 50 avisos agendados de cada vez, refeitos a cada abertura do app; uma folha explica as notificações antes do pedido do Android; ao sair da conta, os avisos do aparelho são cancelados.
- Nome "Estrelário" decidido pela Luana em 30/12/2026 ("O nome já está decidido e vai ser esse mesmo."). Marca e ícones em `design/marca/`, ligados no `app.json` (ícone, ícone adaptativo e ícone dos avisos). Identificador na Google Play: `br.com.estrelario.app` (`android.package` no `app.json`), escolhido pela Luana em 30/12/2026; não muda depois da primeira publicação. Checagem de 28/12/2026, preliminar, não é parecer jurídico:
  - Google Play: nenhum app com esse nome, com ou sem acento.
  - INPI: nenhum registro ou pedido nas classes 9 (software/apps) e 42 (serviços de tecnologia).
  - Risco: a EDISCA tem "Estrelário" registrado na classe 41 (educação e entretenimento), em vigor até 07/05/2029, e pode se opor por afinidade. Há também um pedido de outra pessoa na classe 43 (restaurantes e hotéis), em análise.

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

Builds pelo EAS (`eas.json`, 30/12/2026): perfil `preview` gera o `.apk` de teste e `production` o `.aab` da loja, com número de versão guardado no Expo e as variáveis do Supabase nos ambientes do Expo. Passo a passo em `docs/versao-de-teste.md`; roteiro de revisão no celular em `docs/roteiro-teste-celular.md`. Nenhum build nem projeto no Expo foi criado ainda (usam a conta da Luana).

## Pendências

- Configurar o Supabase e o Google para o login funcionar (passo a passo em `docs/configurar-login.md`), incluindo um serviço de e-mail próprio antes do teste fechado
- Página na web para pedir exclusão de conta sem o app (exigência da Google Play)
