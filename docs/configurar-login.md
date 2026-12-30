# Configurar o login (Supabase e Google)

O código do login já está pronto. Falta ligar dois serviços, uma vez só, pelos sites deles. Nada disso vai para o Git.

Em linguagem simples:

- O **Supabase** guarda as contas, manda os e-mails de confirmação e de senha nova e confere as senhas.
- O **Google Cloud** é onde o Google deixa o app usar o "Continuar com o Google". O app não fala com o Google direto: quem fala é o Supabase, e o app só abre a janela do Google.

## 1. Supabase

1. O projeto do Estrelário já existe em supabase.com: "Estrelário", na organização Pina Dev, região São Paulo (criado em 30/12/2026, com o banco já aplicado; veja `docs/banco-de-dados.md`).
2. Em **Project Settings > API**, copie a **Project URL** e a **Publishable key**. Copie o `.env.example` para `.env` e cole as duas ali.
3. Em **Authentication > Sign In / Providers > Email**:
   - deixe **Confirm email** ligado. É ele que faz o "mesmo e-mail, mesma conta" funcionar com segurança: o Supabase só junta o login do Google com o de senha quando o e-mail foi confirmado;
   - em **Minimum password length**, ponha **8**, igual ao app.
4. Em **Authentication > URL Configuration**, em **Redirect URLs**, adicione:
   - `estrelario://**` (o app instalado no celular);
   - `exp://**` (só enquanto testa pelo Expo Go; pode tirar antes de publicar).

   Esses são os endereços para onde os links dos e-mails e a janela do Google devolvem a pessoa. Sem eles, o link abre uma página de erro.
5. **E-mails de verdade.** O servidor de e-mail que vem com o Supabase é só para testes: manda poucos e-mails por hora e só para quem é da equipe do projeto. Antes do teste fechado na Google Play, ligue um serviço de e-mail em **Authentication > Emails > SMTP Settings** (Resend, Brevo ou outro). Ali também dá para traduzir os textos dos e-mails para português.

## 2. Google Cloud

1. Em console.cloud.google.com, crie um projeto (por exemplo, "Estrelário").
2. Em **APIs e serviços > Tela de consentimento OAuth** (ou **Google Auth Platform**), preencha o nome do app, o e-mail de suporte e escolha **Externo**. Os escopos padrão (`email`, `profile`, `openid`) bastam.
3. Em **Credenciais > Criar credenciais > ID do cliente OAuth**, escolha **Aplicativo da Web**.
   - Em **URIs de redirecionamento autorizados**, cole o endereço que o Supabase mostra na tela do provedor Google (Authentication > Sign In / Providers > Google). Ele tem este formato: `https://<seu-projeto>.supabase.co/auth/v1/callback`.
4. Copie o **ID do cliente** e a **Chave secreta do cliente**.

## 3. Juntar os dois

1. No Supabase, em **Authentication > Sign In / Providers > Google**, ligue o provedor e cole o ID e a chave secreta do passo anterior.
2. A chave secreta fica só no Supabase. Ela não vai para o `.env` nem para o código do app.

## Como testar

1. `npm start` e abra no celular.
2. Criar conta com e-mail: o e-mail de confirmação chega; tocar no link abre o app já logado.
3. Esqueci a senha: o link abre a tela "Crie uma senha nova".
4. Continuar com o Google: abre a janela do Google; ao escolher a conta, volta para o app logado.
5. Feche o app e abra de novo: continua logado.

Se algo der errado, a mensagem "Este jeito de entrar ainda não está ligado nesta versão do app" quer dizer que o `.env` ou o provedor no Supabase não foi preenchido.
