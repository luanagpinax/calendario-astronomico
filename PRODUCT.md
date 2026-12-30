# Product

<!-- impeccable:product-schema 1 -->

Escrito em 29/12/2026 a partir do CLAUDE.md, das decisões já confirmadas pela Luana e do pedido dela de 29/12. Não houve rodada de perguntas nesta sessão (sem ferramenta de pergunta); o que foi inferido está marcado com "(inferido)".

## Platform

android

## Stack

React Native + Expo + TypeScript (decisão da Luana, registrada no CLAUDE.md). Astronomy Engine para os cálculos no aparelho, Supabase para login e sincronização, notificações locais agendadas para os alertas. Os protótipos de design são páginas HTML estáticas que simulam o app no celular.

## Users

Qualquer pessoa no Brasil que quer saber o que vai acontecer no céu da cidade dela e ser avisada antes, não só entusiastas de astronomia. Uso típico (inferido): olhar o app no celular em momentos soltos do dia para ver o próximo evento, e abrir de novo à noite, ao ar livre, quando chega o aviso.

## Product Purpose

Mostrar, para o local escolhido, os eventos do céu (eclipses, superluas, fases da Lua, chuvas de meteoros), dizer se cada um é visível ali e qual o melhor horário, e avisar antes. Sucesso: a pessoa não perde um evento que dava para ver da casa dela.

## Positioning

Calendário pessoal do céu, e não mapa do céu: a resposta é sempre para o lugar da pessoa ("visível aqui, às 12h59"), em português e em linguagem simples. Os concorrentes visíveis na Google Play (Stellarium, Star Walk 2, Sky Tonight, Sky Map) são mapas do céu.

## Operating Context

Celular Android, uma mão, telas curtas de consulta. À noite, ao ar livre, olhos se acostumando ao escuro (inferido). Notificação do aviso leva direto ao detalhe do evento.

## Capabilities and Constraints

- Primeira versão: localização por GPS ou cidade digitada; lista de eclipses, superluas, fases da Lua e chuvas de meteoros; para cada evento, se é visível no local e o melhor horário; alertas configuráveis (tipos e antecedência); login.
- Login obrigatório antes de qualquer informação, com Google ou e-mail e senha (Luana, 28/12/2026).
- Fases da Lua desenhadas como vistas do hemisfério sul (Luana, 28/12/2026).
- Horários guardados em UTC e mostrados no fuso do local escolhido, com o fuso dito na tela.
- Fora por enquanto: mapa do céu, realidade aumentada, assinatura, iPhone.
- Totalmente grátis no lançamento.
- Exigências da Google Play para app com conta: Excluir conta dentro do app.

## Brand Commitments

- Nome "Estrelário" decidido pela Luana em 30/12/2026 (a checagem de marca de 28/12/2026 apontou risco na classe 41 do INPI). Marca com o símbolo Rastro e o meteoro no acento: DESIGN.md, seção Marca, e `design/marca/`.
- Cor principal roxo, violeta, lilás (Luana, 28/12/2026, reafirmado em 29/12/2026).
- Textos em português do Brasil.
- Sensação pedida (Luana, 29/12/2026): imersivo, com animações suaves e fluidas, "como se estivesse flutuando"; disruptivo, mas com navegação simples e fácil; o usuário deve sentir que navega no espaço; textos (UX writing) adaptados a esse conceito.
- Referências visuais da Luana (29/12/2026): três telas de apps espaciais (painel escuro com globo e dourado; seleção de planetas e roteiro em azul-noite com laranja; reserva de viagem com cartão de embarque). Servem como régua de acabamento, não como composição a copiar.
- Direção visual oficial: "Planetário", escolhida pela Luana em 28/12/2026 (ver DESIGN.md). "Teto de estrelas" e "Noite violeta" ficam só como referência.

## Evidence on Hand

- Dados reais de 2027 com fontes: `eventos-2027.md` (eclipses NASA, fases USNO, chuvas IMO, superluas).
- Imagens reais com licença e crédito (NASA e outras), lista em `design/imagens/CREDITOS.md`.
- Não há usuários, depoimentos, números de downloads nem avaliações: não inventar.

## Product Principles

1. A resposta é para o lugar da pessoa: visível aqui ou não, e a que horas, no fuso dela.
2. Simples, fácil e rápido vence completo: três toques até qualquer informação.
3. Honestidade sobre o céu: foto de outro ano diz o ano; previsão incerta diz que é incerta.
4. Encantar sem atrapalhar: o espetáculo nunca esconde o horário nem o botão de avisar.

## Accessibility & Inclusion

Contraste de texto 4,5:1 ou mais, áreas de toque de 48 dp ou mais, tamanho de fonte seguindo o ajuste do sistema, e caminho para "Remover animações" do Android (quadro parado ou corte direto). Visibilidade sempre dita em texto, nunca só por cor.
