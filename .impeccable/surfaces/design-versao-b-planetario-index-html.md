---
version: 1
slug: "design-versao-b-planetario-index-html"
primary_target: "design/versao-b-planetario/index.html"
related_targets: []
---

# Surface: Estrelário, protótipo completo do app · Versão B "Planetário"

Scope: as mesmas telas da versão A, como protótipo clicável num celular Android simulado.
Mode: operate (mesmo raciocínio da versão A).
Audience/job: igual à versão A.
Constraints: PRODUCT.md.
Roll: degraded, mesma rodada da versão A (seed:13b1fb82749329a5). Esta é a candidata 1 da lista própria, apresentada como escolha do Impeccable. Risco honesto: é a direção mais familiar da lista; muitos apps de céu lembram planetário.

## Direction contract
THESIS: Cada tela é uma sessão de planetário sobre a sua cidade: o domo mostra o céu do seu local, as luzes baixam quando um evento começa e o horário se escolhe girando o céu. Recusa a lista de eventos solta num fundo preto.
OWN-WORLD: Domo azul-violeta (#0B0A24 no alto, #2B1E6B perto do horizonte), silhueta da cidade em violeta quase preto (#07061A), estrelas brancas e lavanda; âmbar do projetor (#FFB85C) só no melhor horário e no botão principal; violeta #8E6BFF para seleção. Red Hat Display nos títulos, Red Hat Text no texto, Michroma nas leituras de horário e altura.
STORY: A pessoa entra e está sentada no domo do céu da cidade dela; vê a próxima sessão (evento) com o horário, abre e as luzes baixam, o evento sobe no arco do céu até o melhor horário; ela acende o aviso.
FIRST VIEWPORT: Barra de app com "Céu de Rio de Janeiro"; metade de cima é o domo com estrelas girando e o horizonte da cidade; o evento da sessão de hoje marcado no arco com o horário em Michroma; cartão da sessão sobre o horizonte com nome, visibilidade e botão "Avisar"; barra de navegação de 4 abas.
FORM: lista própria, posição 1 (planetário), escolha do Impeccable; seed:13b1fb82749329a5
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
