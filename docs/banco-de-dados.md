# Banco de dados (Supabase)

Explicação em linguagem simples do que o Estrelário guarda no servidor, por que, e como pôr no ar. O SQL de verdade está em `supabase/migrations/`.

## A ideia geral

O app calcula o céu no próprio celular (Astronomy Engine). O servidor guarda só o que é da pessoa e precisa voltar quando ela troca de celular ou reinstala o app: o nome, o local escolhido e os avisos. Nenhum evento astronômico fica no banco.

Pense no Supabase como uma planilha online com quatro abas, em que cada pessoa só enxerga as próprias linhas.

| Tabela | Linhas por pessoa | O que guarda |
|---|---|---|
| `perfis` | 1 | O nome. O e-mail e a senha ficam com o próprio Supabase, numa área separada (`auth.users`) que o app não lê direto. |
| `locais_escolhidos` | 0 ou 1 | O local de onde ela olha o céu: nome ("Recife, PE"), latitude, longitude e fuso ("America/Recife"). Trocar de local substitui o anterior. |
| `preferencias_avisos` | 1 | A seção "Quando avisar" (na hora, 1 hora, 1 dia ou 1 semana antes) e a seção "Avisar sozinho" (um liga/desliga para eclipses, superluas, fases da Lua e chuvas de meteoros). |
| `avisos_por_evento` | várias | Os eventos em que ela mexeu no aviso, um por um. |

### Conta nova

Quando alguém cria conta (com e-mail ou com o Google), o banco cria sozinho o perfil e as preferências com os padrões do protótipo: avisar 1 dia antes; eclipses, superluas e chuvas de meteoros ligados; fases da Lua desligadas. O nome vem do cadastro do app (campo `nome`) ou do Google. O local só aparece depois da tela Escolher local.

### Como os avisos funcionam

Um evento avisa se:

1. existe uma linha dele em `avisos_por_evento` com `ligado = true` (ela tocou em "Avisar antes"), **ou**
2. não existe linha dele e o tipo está ligado em "Avisar sozinho".

Uma linha com `ligado = false` quer dizer "desliguei este de propósito", para que um eclipse que entrou sozinho pelo tipo possa ser tirado sem desligar todos os eclipses.

Como os eventos são calculados no aparelho, cada um precisa de um identificador que não muda: `tipo-AAAA-MM-DD`, em minúsculas e sem acento (ex.: `eclipse-solar-2027-02-06`, `superlua-2027-01-22`). O banco aceita letras minúsculas, números, ponto, hífen e sublinhado. O formato exato fica combinado com a tarefa dos cálculos.

### O local fica arredondado

Latitude e longitude ficam com 2 casas decimais, o que dá cerca de 1 km (decisão da Luana, 30/12/2026). Para o céu não faz diferença: o horário de nascer e pôr da Lua muda segundos. Em troca, o banco nunca guarda o endereço exato de ninguém. Se o app mandar mais casas, o banco arredonda sozinho.

O fuso precisa ser um nome que o Postgres conhece (padrão IANA). Um fuso errado é recusado na hora de salvar, em vez de dar horários errados depois.

## Segurança: quem vê o quê

O app leva dentro dele a "chave publicável" do Supabase. Ela não é segredo: qualquer pessoa pode extrair do app. Por isso quem protege os dados não é a chave, são as **regras de acesso (RLS, Row Level Security)**, que o banco confere a cada leitura e escrita.

As regras do Estrelário são as mesmas em todas as tabelas:

- **Sem conta:** não lê nem escreve nada.
- **Com conta:** só lê, cria, muda e apaga as linhas em que o dono é ela mesma. Uma consulta "me dê todos os perfis" devolve um perfil só.
- O perfil e as preferências não podem ser criados nem apagados pelo app: nascem com a conta e morrem com ela.

A chave secreta (service role), que passa por cima das regras, nunca vai para o app nem para o repositório.

## Excluir conta

A Google Play exige que um app com conta deixe a pessoa excluir a conta de dentro dele. O banco já tem isso pronto: a função `excluir_minha_conta`.

No app, depois da confirmação em Ajustes:

```ts
const { error } = await obterSupabase().rpc('excluir_minha_conta');
if (!error) await sair(); // o login guardado no aparelho ainda vale por alguns minutos, então sai na hora
```

A função apaga a conta de quem chamou. Como toda tabela está ligada à conta com `on delete cascade` ("apagou a conta, apaga junto"), o perfil, o local, as preferências e os avisos somem na mesma hora. Ela não consegue apagar a conta de outra pessoa.

Duas coisas para lembrar:

- Toda tabela nova com dados da pessoa precisa da mesma ligação com `on delete cascade` e das mesmas regras de acesso.
- A Google Play também pede um endereço na web onde alguém possa pedir a exclusão sem o app (por exemplo, uma página com um formulário ou um e-mail de contato). Isso fica para a etapa de publicação.

## O projeto no Supabase

O projeto "Estrelário" foi criado em 30/12/2026 na organização Pina Dev (plano grátis), região São Paulo (`sa-east-1`), e a migração inicial já está aplicada nele. O projeto "Viaggiare", na mesma organização, é de outro app e não deve ser usado aqui.

- Endereço da API: `https://wanfjcejmomzsekvknuq.supabase.co`
- A chave publicável está em **Project Settings > API**. Copie o `.env.example` para `.env` e cole o endereço e a chave ali.
- No plano grátis, o Supabase pausa o projeto depois de uma semana sem uso. Basta abrir o painel e reativar.

Mudanças futuras no banco viram novos arquivos em `supabase/migrations/` (`npx supabase migration new <nome>`), aplicados com:

```sh
npx supabase login
npx supabase link --project-ref wanfjcejmomzsekvknuq
npx supabase db push
```

Um arquivo que já foi aplicado nunca é editado. Para gerar os tipos de novo: `npx supabase gen types typescript --linked > src/services/supabase/banco.types.ts`.

## Testes

`supabase/tests/database/regras_de_acesso.test.sql` tem 24 testes (pgTAP) que conferem: conta nova ganha perfil e preferências; quem não entrou não vê nada; uma conta não vê nem mexe nos dados da outra; o local é arredondado; fuso errado é recusado; excluir a conta apaga tudo dela e nada das outras.

Para rodar, com o Docker aberto:

```sh
npx supabase start
npx supabase test db
```

Os testes rodam numa cópia local do banco e desfazem tudo no fim.

## Arquivos

```
supabase/
  config.jsonc                                   configuração do Supabase local (gerada pelo supabase init)
  migrations/20261230030107_estrutura_inicial.sql tabelas, regras de acesso e funções
  tests/database/regras_de_acesso.test.sql       testes do banco
src/services/supabase/banco.types.ts             tipos das tabelas para o TypeScript
```
