# Arquitetura do app

Estudo de organização pedido pela Luana em 30/12/2026, a partir da estrutura que ela definiu: `src` com `components`, `pages`, `hooks` e `services`, telas em pastas próprias com o `.tsx`, o estilo e um hook de lógica (como `useLogin.ts`), e a ideia de seguir MVVM.

Conclusão: a estrutura dela já é um MVVM. Cada camada tem uma pasta, e as rotas do Expo Router ficam numa pasta separada que só aponta para as telas.

## A estrutura

```
src/
  app/          Rotas do Expo Router. Um arquivo por endereço, de uma ou duas linhas.
  pages/        Telas. Uma pasta por tela, com View, estilo e ViewModel.
  components/
    global/     Design system: Botao, Campo, Texto, LogoGoogle...
    shared/     Peças reutilizadas em mais de uma tela: Domo, TelaEmConstrucao...
  hooks/        Hooks usados por várias telas: sessão (Zustand), fontes...
  services/     Dados e regras: Supabase, login, cálculos astronômicos.
  theme/        Tokens do DESIGN.md e mixins de estilo (o "Sass" do projeto).
```

`app/` e `theme/` são as duas únicas pastas além das quatro pedidas:

- **`app/`** é exigida pelo Expo Router: todo arquivo dentro dela vira uma rota. Por isso as telas não moram ali. Cada rota é só um apelido para a tela de verdade em `pages/`:

  ```tsx
  // src/app/(auth)/entrar.tsx
  export { default } from '@/pages/login/LoginPage';
  ```

  Assim, mudar um endereço (ou trocar de biblioteca de navegação um dia) não mexe nas telas, e as pastas de `pages/` podem ter arquivos de estilo e de lógica sem virarem rotas por engano.

- **`theme/`** guarda os tokens do `DESIGN.md` (cores, tipografia, raios, espaços) e os mixins. Faz o papel das variáveis e mixins do Sass.

## MVVM: o papel de cada camada

MVVM separa a tela em três partes, para que a lógica possa ser testada sem desenhar nada e o desenho possa mudar sem quebrar a lógica.

| Camada | O que faz | Onde fica | Exemplo |
|---|---|---|---|
| **Model** | Os dados e as regras do negócio. Não sabe que existe tela. | `services/` | `authService.ts` fala com o Supabase; `astronomia/eclipses.ts` calcula eclipses |
| **ViewModel** | O estado da tela e as ações que ela oferece. Chama o Model, traduz erros para mensagens, decide para onde navegar. Não desenha nada. | `pages/<tela>/use<Tela>.ts` | `useLogin.ts`: e-mail, senha, erros, `entrar()` |
| **View** | Desenha o que o ViewModel entrega e repassa os toques. Sem regra de negócio. | `pages/<tela>/<Tela>Page.tsx` + `<Tela>Page.styles.ts` | `LoginPage.tsx` |

Regra de dependência: View → ViewModel → Model, sempre nessa direção. Uma tela nunca chama o Supabase direto; um service nunca importa um componente.

`hooks/` guarda o que vários ViewModels usam: o estado global do app (Zustand) e as consultas de dados compartilhadas (TanStack Query). Um hook que só uma tela usa fica dentro da pasta dela.

### Estado: Zustand e TanStack Query

Em linguagem simples, há dois tipos de estado:

- **Estado do app** (quem está logado, o local escolhido, preferências): vive no aparelho e muda quando a pessoa age. Fica no **Zustand**, em `hooks/useSessaoStore.ts`.
- **Dados do servidor** (o que está guardado no Supabase, como avisos e favoritos): a cópia oficial está longe. O **TanStack Query** busca, guarda em cache, mostra "carregando" e tenta de novo quando a conexão volta. Envio de dados (como o login) usa `useMutation`.

Os cálculos astronômicos não precisam de servidor: o Astronomy Engine roda no próprio celular, em `services/astronomia/`.

## Exemplo completo: a tela de login

```
src/app/(auth)/entrar.tsx          rota: só reexporta a tela
src/pages/login/
  LoginPage.tsx                    View
  LoginPage.styles.ts              estilo (StyleSheet em BEM)
  useLogin.ts                      ViewModel
  useLogin.test.ts                 testes da validação
src/services/auth/authService.ts   Model: entrar, sair, sessão
src/services/supabase/cliente.ts   Model: conexão com o Supabase
src/hooks/useSessaoStore.ts        estado global da sessão (Zustand)
```

O caminho de um toque em "Entrar":

1. `LoginPage.tsx` chama `vm.entrar()`. A tela não sabe o que acontece depois.
2. `useLogin.ts` valida o e-mail e a senha. Se algo falta, devolve a mensagem de erro do campo e para ali.
3. Se está tudo certo, chama `entrarComEmail()` do `authService` por um `useMutation` (TanStack Query), que cuida do "enviando".
4. O `authService` fala com o Supabase e devolve um `Usuario` simples, ou um erro com um código (`credenciais-invalidas`, `sem-conexao`...).
5. O ViewModel transforma o código numa frase em português e a View mostra.
6. Quando o login dá certo, o Supabase avisa que a sessão mudou, o `useSessaoStore` é atualizado e as rotas protegidas levam a pessoa para Escolher local ou Início.

Os testes de `useLogin.test.ts` conferem a validação sem abrir o app.

## O fluxo de conta

Completado em 30/12/2026. Como configurar o Supabase e o Google: `docs/configurar-login.md`.

```
src/pages/boas-vindas/          abertura: Google, criar conta, já tenho conta
src/pages/login/                Entrar (e-mail e senha, Google, Esqueci a senha)
src/pages/criar-conta/          formulário e, depois, "Confira seu e-mail"
src/pages/esqueci-a-senha/      folha do Material 3 por cima de Entrar
src/pages/redefinir-senha/      Senha nova, aberta pelo link do e-mail
src/components/shared/TelaDeConta   molde das telas de conta (domo, título, formulário)
src/hooks/useEntrarComGoogle.ts     "Continuar com o Google", usado por três telas
src/hooks/useLinksDeConta.ts        atende os links dos e-mails que abrem o app
src/services/auth/authService.ts    Model: criar conta, entrar, Google, senha nova
src/services/auth/linksDeConta.ts   lê os links que o Supabase devolve
src/services/auth/regras.ts         regras dos campos (e-mail, 8 caracteres)
src/services/auth/mensagensDeErro.ts frases de erro, iguais em todas as telas de conta
```

As frases de erro são texto de tela, mas ficam em `services/auth/` porque quatro ViewModels mostram as mesmas. O Model continua devolvendo só o código; cada ViewModel escolhe a frase e pode trocar alguma para o contexto dele.

Como funciona, em linguagem simples:

- **Links que voltam para o app.** Confirmação de e-mail, senha nova e a janela do Google devolvem a pessoa por um link `estrelario://#access_token=...`. Os dois tokens são o crachá da sessão: `useLinksDeConta` entrega o link ao `authService`, que abre a sessão no Supabase.
- **Senha nova.** O link já deixa a pessoa logada. Para ela não cair direto no app, o store liga `redefinindoSenha` antes de a sessão chegar, e as rotas protegidas mostram só a tela Senha nova até ela salvar.
- **Google.** O app abre a janela do próprio Google (Custom Tabs no Android) com o endereço que o Supabase gera, e lê a volta pelo mesmo tipo de link. Funciona no Expo Go e não precisa de biblioteca nativa do Google.
- **Mesmo e-mail, mesma conta.** O Supabase junta sozinho as formas de entrar com o mesmo e-mail confirmado. Se alguém tenta criar conta com um e-mail que já existe, a tela avisa e manda entrar.
- **Continuar logado.** O Supabase guarda a sessão no aparelho (AsyncStorage) e a renova enquanto o app está aberto. Ao reabrir, `useSincronizarSessao` lê essa sessão antes de esconder a tela de abertura.

## Ajustes: sair e excluir conta

Feito em 30/12/2026.

```
src/pages/ajustes/                  View, estilo e ViewModel da aba
src/components/global/Folha         folha do Material 3 com véu, para confirmações
src/components/shared/LinhaDeAjuste linha das listas de ajustes (também serve para Avisos)
src/services/auth/authService.ts    excluirConta() e as formas de entrar da conta
src/services/auth/dadosNoAparelho.ts apaga o local guardado no celular e os avisos agendados
```

Como funciona, em linguagem simples:

- **Forma de entrar.** O Supabase guarda em cada conta a lista de jeitos de entrar (`app_metadata.providers`). Como o mesmo e-mail é a mesma conta, pode aparecer "Google e e-mail e senha".
- **Sair.** Primeiro o app apaga do celular o local guardado e os avisos agendados, depois encerra a sessão. Na conta nada muda: ao entrar de novo, o local volta do Supabase. Mesmo sem internet a pessoa sai deste celular.
- **Excluir conta.** O app chama a função `excluir_minha_conta` do banco (`docs/banco-de-dados.md`). Ela só apaga a conta de quem chamou, e o perfil, o local, as preferências e os avisos somem junto. Só depois que o servidor confirma, o app apaga o que estava no celular e esquece a sessão. Se der erro, nada é apagado e a folha diz o porquê. A função já está no projeto Supabase do Estrelário (PR #27); para funcionar no app, falta pôr o endereço e a chave publicável no `.env`.

## Estilo: StyleSheet no jeito Sass + BEM

O React Native não tem CSS nem classes, então a convenção imita o Sass com BEM dentro do `StyleSheet.create`:

| Sass + BEM | Aqui |
|---|---|
| Variáveis (`$cor-ambar`) | `cores.ambar`, `espacos.lg`, `raios.pilula` de `@/theme` |
| Mixins (`@include texto(corpo)`) | Funções de `@/theme/mixins`: `...texto('corpo')`, `...pilula(56)` |
| Partials (`_botao.scss`) | Um `.styles.ts` por componente ou tela |
| Bloco `.login` | Chave `'login'` |
| Elemento `.login__titulo` | Chave `'login__titulo'` |
| Modificador `.botao--principal` | Chave `'botao--principal'` |
| Aninhamento | Chaves agrupadas por bloco, na ordem bloco → elementos → modificadores |

Uso na View, combinando modificadores como se fossem classes:

```tsx
<Pressable style={[estilos['botao'], estilos[`botao--${variante}`], desativado && estilos['botao--desativado']]} />
```

Regras:

- Nenhuma cor, tamanho de fonte, raio ou espaço solto nos estilos: sempre um token. Se faltar token, ele entra primeiro no `DESIGN.md` e no `theme/`.
- O nome do bloco é o nome do componente ou da tela, em português, minúsculo e com hífen (`botao`, `cartao-sessao`, `login`).
- Fontes personalizadas no Android não aceitam `fontWeight`: o peso vem do nome da fonte, já embutido nos mixins de texto.

## Testes

Jest com o preset `jest-expo`. Os testes ficam ao lado do código (`*.test.ts`) ou em `__tests__/`. Os cálculos de `services/astronomia/` são conferidos contra os horários da NASA (eclipses) e do USNO (fases da Lua) listados em `eventos-2027.md`, com tolerância de poucos minutos.

## Exemplo: o local escolhido

```
src/app/escolher-local.tsx          rota da primeira escolha (conta sem local)
src/app/trocar-local.tsx            mesma tela, com Voltar, para trocar depois
src/pages/escolher-local/           View, estilo e ViewModel (GPS, busca, guardar)
src/services/local/cidades.ts       busca e cidade mais próxima, na lista do IBGE
src/services/local/gps.ts           permissão, posição aproximada e local do ponto
src/services/local/fuso.ts          nome do fuso ("Brasília (UTC−3)") e hora no fuso
src/services/local/localService.ts  guarda no aparelho e na conta (Supabase)
src/hooks/useLocalDaConta.ts        procura o local da conta logo depois do login
```

Ao entrar, `useLocalDaConta` procura o local que a conta já tem. Enquanto procura, a tela de abertura do Android continua na frente (na abertura do app) ou Escolher local mostra "Abrindo o seu céu…" (logo depois do login). Se achar, as rotas protegidas levam ao Início; se não, a pessoa escolhe.

## Os avisos

Feitos em 30/12/2026. Os avisos são notificações agendadas no próprio celular: tocam mesmo com o app fechado e sem internet. Nenhum servidor manda nada.

```
src/services/avisos/
  tipos.ts                 preferências, escolhas por evento e o pouco que um aviso precisa de um evento
  regras.ts                Model sem aparelho: o evento avisa? quando toca? qual o texto? (testado)
  deEventos.ts             adaptador do motor de eventos (services/astronomia) para os avisos
  preferenciasService.ts   Model: guarda as escolhas no aparelho e na conta (Supabase)
  notificacoesService.ts   Model: permissão do Android, canal e agendamento (expo-notifications)
src/hooks/
  usePreferenciasDeAvisos.ts   escolhas da conta (TanStack Query), com mudança na hora
  usePermissaoDeAvisos.ts      permissão, relida quando o app volta das configurações
  useAvisoDoEvento.ts          botão "Avisar antes" para Início, Calendário e Detalhe
  useAvisosStore.ts            permissão e folha aberta ou fechada (Zustand)
  useAgendaDeAvisos.ts         mantém as notificações em dia; montado no layout raiz
src/pages/avisos/              aba Avisos: sessões marcadas, Quando avisar, Avisar sozinho
src/pages/permitir-avisos/     folha (Folha do design system) que explica as notificações antes do pedido do Android; montada no layout raiz
```

Como funciona, em linguagem simples:

- **Quem avisa.** Um evento avisa se a pessoa tocou em "Avisar antes" nele, ou se o tipo dele está ligado em "Avisar sozinho" e ela não desligou aquele evento (a mesma regra da tabela `avisos_por_evento`, em `docs/banco-de-dados.md`).
- **Quando toca.** Com a antecedência escolhida antes do melhor horário no local. Se a pessoa liga tarde demais (por exemplo, "1 dia antes" para um evento daqui a 3 horas), toca na hora do evento.
- **No fuso certo.** O texto diz "Amanhã às 12:59" na hora do local escolhido, não na do celular.
- **Sempre em dia.** O Android guarda um número limitado de alarmes por app, então ficam agendados só os 50 próximos. `useAgendaDeAvisos` refaz a lista sempre que algo muda (preferências, local, eventos, permissão) e a cada abertura do app.
- **Primeiro a explicação, depois o Android.** Na primeira vez em "Avisar antes", a folha `permitir-avisos` explica por que o app quer mandar notificações. Só em "Continuar" aparece o pedido do Android. Se a pessoa negar de vez, a aba Avisos mostra o aviso vermelho com "Abrir configurações".
- **Tocar no aviso** abre o Detalhe do evento. **Sair da conta** cancela os avisos agendados no aparelho; eles continuam guardados na conta.

## Exemplo: Início, Calendário e Detalhe do evento

Feitos em 30/12/2026 a partir do protótipo Planetário.

```
src/pages/inicio/              próxima sessão em destaque, Próximas sessões, botão do local e da conta
src/pages/calendario/          mês em grade com os eventos marcados, sessões do mês ou do dia tocado
src/pages/detalhe-evento/      domo a 44%, relógio do céu, No seu céu, Como ver, imagem com crédito, Avisar antes
src/components/shared/Domo/    o céu do local: cor pela altura do Sol, estrelas girando, silhueta, astro e arco
src/components/shared/         ItemDeEvento, DataEmCirculo, EtiquetaDeVisibilidade, Lua (vista do local), AvisoRapido
src/hooks/useEventosDoLocal.ts eventos deste ano e do próximo no local, sem as chuvas de meteoros fracas
src/hooks/useReduzirMovimento.ts segue o "Remover animações" do Android
src/services/ceu/              apresentação dos eventos (etiquetas, frases, datas por extenso), posição dos astros, cor do céu, imagens
assets/imagens/eventos/        uma foto por tipo de evento, com o crédito em services/ceu/imagens.ts (fontes em design/imagens/CREDITOS.md)
```

Como funciona, em linguagem simples:

- **Os dados vêm do motor de eventos.** As telas não calculam nada do céu: leem `useEventosDoLocal`, que usa o `useEventosAstronomicos`. As frases que três telas repetem ("Visível daqui", "Melhor às 20:13", "No seu céu") ficam em `services/ceu/apresentacao.ts`.
- **O destaque do Início** é o próximo evento que dá para ver daqui e que não é uma fase comum da Lua (essas acontecem toda semana). Sem nenhum, o próximo evento.
- **O Domo mostra o céu de verdade.** A cor do céu sai da altura do Sol no instante mostrado (noite, crepúsculo, dia), e o astro fica onde o Astronomy Engine diz que ele está no céu da cidade: o leste à direita, o oeste à esquerda, a altura de baixo para cima. Só a cobertura do Sol entre o começo e o fim do eclipse é simulada, e a tela diz isso.
- **O relógio do céu** anda de 5 em 5 minutos enquanto o eclipse acontece ou enquanto a Lua está no céu. No TalkBack é um controle ajustável de 15 em 15 minutos. Chuvas de meteoros e Lua nova mostram só o horário.
- **A Lua é desenhada como se vê do local**: no hemisfério sul, a crescente fica clara do lado esquerdo.
- **Imagens:** por enquanto vão os quadros parados. As versões animadas (eclipse e fases) precisam de um leitor de WebP animado que o app ainda não tem.

## Próximos passos que esta base deixa prontos

- Configurar o Supabase e o Google para o login funcionar de verdade (`docs/configurar-login.md`).
- Animar o Domo entre as telas (o céu girando na troca de aba e o evento subindo pelo arco ao abrir o Detalhe) e mostrar as imagens animadas.
