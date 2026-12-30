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

## Próximos passos que esta base deixa prontos

- Trocar as telas provisórias pelas de verdade, seguindo o padrão do login.
- Ligar o login com Google (precisa de um projeto no Google Cloud e da configuração no Supabase).
- Desenhar o Domo de verdade (hoje é um degradê simples) e as abas no padrão do protótipo.
