# Versão de teste Android (EAS)

Como gerar o arquivo do Estrelário para instalar no celular, e depois o arquivo que vai para a Google Play. A configuração está no `eas.json`. Nada aqui foi rodado ainda: os passos usam a sua conta do Expo.

## O que é o EAS, em linguagem simples

Até agora o app roda pelo Expo Go, que é um "app emprestado": ele abre o código do Estrelário por dentro dele. Para ter o Estrelário instalado de verdade, com nome, notificações e o endereço `estrelario://` funcionando, é preciso compilar o app.

O **EAS Build** é o serviço do Expo que faz essa compilação nos computadores deles. Você manda o código, espera numa fila e recebe um link para baixar o arquivo pronto. Ele também guarda a chave que assina o app (a "assinatura digital" que prova que as próximas versões são suas). Não perca o acesso à conta do Expo: sem essa chave, a Google Play não aceita atualizações.

## Os dois perfis do `eas.json`

| Perfil | Arquivo | Para quê | Comando |
|---|---|---|---|
| `preview` | `.apk` | Instalar direto no seu celular e no de quem for testar. Sem ferramentas de desenvolvimento, igual ao app final. | `npm run build:teste` |
| `production` | `.aab` | Enviar para a Google Play (teste fechado e publicação). Não instala direto no celular. | `npm run build:loja` |

Outras escolhas do arquivo:

- `"environment"`: cada perfil lê as variáveis de um ambiente do Expo (`preview` ou `production`). É assim que o endereço e a chave do Supabase chegam ao build, já que o `.env` fica só no seu computador e não vai para o Expo.
- `"appVersionSource": "remote"` e `"autoIncrement": true`: o Expo guarda o número interno de cada versão (o `versionCode` que a Google Play exige que sempre aumente) e soma 1 a cada build da loja. Você só muda a versão que as pessoas veem (`version` no `app.json`, hoje `0.1.0`).

## Antes do primeiro build (uma vez só)

1. **Instale o EAS no seu computador:** `npm install -g eas-cli`.
2. **Entre na sua conta do Expo:** `eas login` (se não tiver conta, crie em expo.dev).
3. **Crie o projeto no Expo:** `eas init` na pasta do repositório. Ele cria o projeto "estrelario" em expo.dev e escreve o `projectId` e o `owner` no `app.json`. Esses dados não são segredo e precisam ir para o repositório: mande a mudança do `app.json` num PR ou me passe que eu coloco.
4. **Escolha o identificador do app** (`android.package`, por exemplo `com.algumacoisa.estrelario`). O primeiro build pergunta e grava no `app.json`. Depois que o app sai na Google Play, ele não muda nunca mais. Vale decidir antes até do build de teste, porque trocar depois cria outra chave de assinatura e obriga a desinstalar o app de teste.
5. **Cadastre as variáveis do Supabase no Expo.** Em expo.dev, no projeto, abra **Environment variables** e crie as duas, marcando os ambientes **preview** e **production**:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

   Use a visibilidade **Plain text** ou **Sensitive**. Tudo que começa com `EXPO_PUBLIC_` vai dentro do app, então **Secret** não protege nada aqui e ainda esconde o valor de você no site. Isso não é um problema: a chave publicável foi feita para ficar no celular das pessoas. O que protege os dados de cada conta são as regras de acesso do banco (RLS), não o segredo da chave.
6. **Confira o Supabase:** em **Authentication > URL Configuration**, o endereço `estrelario://**` precisa estar em **Redirect URLs** (passo 4 do [`configurar-login.md`](configurar-login.md)). É ele que traz a pessoa de volta ao app instalado depois do Google e dos links de e-mail. O `exp://**` só serve para o Expo Go.

## Gerar e instalar a versão de teste

1. Na pasta do repositório, com a `main` atualizada: `npm run build:teste`.
2. O EAS mostra um link para acompanhar. No plano grátis o build entra numa fila e há um limite de builds por mês (veja em expo.dev, em **Billing**).
3. Quando terminar, abra o link no celular e baixe o `.apk`. O Android vai pedir para permitir a instalação de apps "de fontes desconhecidas" pelo navegador: é esperado para um app que ainda não está na loja.
4. Para mandar a outras pessoas, basta passar o mesmo link. Para o teste fechado da Google Play, use o perfil `production` (a loja não aceita `.apk`).

Quando o Estrelário estiver na Google Play, desinstale a versão de teste antes de baixar a da loja: a Google assina o app da loja com outra chave, e o Android não deixa uma versão substituir a outra.

## O que testar

O roteiro completo está em [`roteiro-teste-celular.md`](roteiro-teste-celular.md).
