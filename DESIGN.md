---
name: Estrelário · Planetário
description: Cada tela é uma sessão de planetário sobre a cidade da pessoa.
colors:
  plateia: "#07061A"
  zenite: "#0B0A24"
  domo: "#1A1450"
  horizonte: "#2B1E6B"
  superficie: "#12102F"
  superficie-alta: "#1C1846"
  linha: "#36307A"
  borda-campo: "#8079C4"
  texto: "#F2EFFF"
  apoio: "#BBB5E6"
  violeta: "#8E6BFF"
  violeta-fundo: "#2E2378"
  ambar: "#FFB85C"
  ambar-escuro: "#1C1000"
  visivel: "#A6F0D2"
  visivel-fundo: "#0F2C2A"
  parcial: "#FFD6A6"
  parcial-fundo: "#34240F"
  erro: "#FFB3C1"
  erro-fundo: "#42142A"
  perigo: "#C42A3F"
typography:
  tela:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: "36px"
    letterSpacing: "-0.02em"
  boas-vindas:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: "40px"
  secao:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: "26px"
  leitura:
    fontFamily: "Michroma, Red Hat Display, sans-serif"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: "32px"
    fontFeature: "tnum"
  leitura-pequena:
    fontFamily: "Michroma, Red Hat Display, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: "16px"
  corpo:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  apoio:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  rotulo:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "18px"
rounded:
  campo: "16px"
  cartao: "24px"
  folha: "30px"
  pilula: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  botao-principal:
    backgroundColor: "{colors.ambar}"
    textColor: "{colors.ambar-escuro}"
    rounded: "{rounded.pilula}"
    height: "56px"
    padding: "0 24px"
  botao-ligado:
    textColor: "{colors.ambar}"
    rounded: "{rounded.pilula}"
    height: "56px"
  botao-contorno:
    textColor: "{colors.texto}"
    rounded: "{rounded.pilula}"
    height: "56px"
  cartao-sessao:
    backgroundColor: "{colors.superficie-alta}"
    rounded: "{rounded.cartao}"
    padding: "20px"
  etiqueta-visivel:
    backgroundColor: "{colors.visivel-fundo}"
    textColor: "{colors.visivel}"
    rounded: "{rounded.pilula}"
    height: "28px"
  etiqueta-parcial:
    backgroundColor: "{colors.parcial-fundo}"
    textColor: "{colors.parcial}"
    rounded: "{rounded.pilula}"
    height: "28px"
  campo:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.campo}"
    height: "56px"
  aba-ativa:
    backgroundColor: "{colors.violeta-fundo}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pilula}"
    size: "64px 32px"
---

# Design System: Estrelário · "Planetário"

Direção oficial do Estrelário, escolhida pela Luana em 28/12/2026 (23h32, horário de Brasília) entre o Planetário, o Teto de estrelas e a Noite violeta. Criada com o Impeccable em 29/12/2026 (UTC). O protótipo clicável está em `design/versao-b-planetario/`; as outras direções ficam só como referência.

## Overview

**Creative North Star: "Uma sessão de planetário sobre a sua cidade"**

Quem já foi a um planetário lembra do momento em que as luzes baixam e o céu aparece sobre o horizonte da cidade. Esta versão faz de cada tela um pedaço desse domo: no alto, o céu do local escolhido, com estrelas girando devagar em volta do polo sul celeste e a silhueta de morros e prédios no horizonte; embaixo, a plateia escura onde ficam os textos e botões.

O domo é um só e acompanha a navegação: cresce na abertura, divide a tela no Início, vira uma faixa nas outras abas e se abre no Detalhe. Trocar de aba gira o céu. Abrir um evento baixa as luzes e faz o evento subir pelo arco do céu até o melhor horário. No Detalhe, a pessoa escolhe a hora girando o céu.

Recusado: lista de eventos solta num fundo preto, painel de nave espacial, neon.

**Key Characteristics:**
- Céu vivo do local no topo, horizonte de cidade genérico, plateia escura embaixo.
- Âmbar do projetor só no melhor horário e no botão principal; violeta para seleção.
- Leituras de horário numa fonte larga (Michroma), como letreiro de planetário.
- Material 3 na estrutura: barra de 4 abas, folhas, diálogos e controles padrão.

## Colors

Céu violeta-azulado em degradê, plateia quase preta, uma luz quente do projetor.

### Primary
- **Zênite** (#0B0A24) a **Horizonte** (#2B1E6B): degradê do céu à noite. De dia o céu clareia para #4E42BE e lavanda #B0A0FF perto do horizonte; no nascer e no pôr do sol entra um brilho âmbar no horizonte.
- **Violeta** (#8E6BFF): seleção, indicador da aba (sobre #2E2378), controle do relógio.

### Secondary
- **Âmbar do projetor** (#FFB85C): botão principal (texto #1C1000, 10,9:1) e melhor horário (10,8:1 sobre a superfície).

### Neutral
- **Plateia** (#07061A), **Superfície** (#12102F), **Superfície alta** (#1C1846), **Linha** (#36307A).
- **Texto** (#F2EFFF, 17,7:1) e **Apoio** (#BBB5E6, 10,4:1). **Borda de campo** (#8079C4, 4,8:1).

### Estados
- Visível: #A6F0D2 sobre #0F2C2A. Parcial: #FFD6A6 sobre #34240F. Não visível: apoio com contorno.
- Erro: #FFB3C1 sobre #42142A. Perigo (só Excluir conta): #C42A3F com texto branco.

### Named Rules
**A regra do projetor.** O âmbar marca o que a pessoa deve olhar ou tocar agora: o melhor horário e uma ação principal por tela.
**A regra do céu de verdade.** O céu muda com a hora escolhida (noite, crepúsculo, dia). Nada de céu roxo ao meio-dia de um eclipse.

## Typography

**Títulos:** Red Hat Display 700, firme e legível. **Texto:** Red Hat Text. **Leituras:** Michroma (horários, datas nos círculos, nomes de dias), larga como letreiro.

### Hierarchy
- **Boas-vindas** (700, 36/40), **Tela** (700, 30/36), **Seção** (700, 20/26).
- **Leitura grande** (Michroma, 26/32 e 32/40 no relógio): melhor horário.
- **Leitura pequena** (Michroma, 10 a 11 px): só em marcações curtas sobre o céu e nos círculos de data, nunca em frases.
- **Corpo** (400, 16/24), **Apoio** (400, 14/20), **Rótulo** (600, 13/18).

## Layout

O domo define o layout: altura de 72% na abertura, 50% no Início, 44% no Detalhe, 30% nas telas de conta e uma faixa de 124 px nas abas Calendário, Avisos e Ajustes. O conteúdo começa logo abaixo do horizonte. Margem lateral de 20 px; listas com linhas de 76 px separadas por linha fina; datas em círculos de 58 px. Espaços: 4, 8, 12, 16, 20, 24, 32.

## Elevation & Depth

Profundidade pelo próprio domo: céu atrás, horizonte, plateia à frente. O cartão da sessão flutua com `0 30px 60px -30px rgba(0,0,0,.9)`; a folha do Detalhe sobe com sombra para cima. No Detalhe, um véu `rgba(4,3,14,.38)` baixa as luzes da sala.

## Shapes

Cartões com 24 px, folhas com 30 px no topo, botões em pílula, botões só de ícone redondos de 48 px com contorno fino e desfoque, datas em círculo. O horizonte é a única forma orgânica.

## Components

**Domo (componente de assinatura).** Canvas único que persiste entre as telas: céu em degradê pela hora, ~260 estrelas girando em torno do polo sul celeste, arco tracejado do evento, corpo do evento (Sol com a Lua cobrindo na proporção simulada, Lua em fase vista do sul, meteoros saindo do radiante), marcador com a data em Michroma, e os pontos Leste e Oeste.

**Relógio do céu.** Controle deslizante padrão (input range) logo abaixo do domo: arrastar muda a hora, gira o céu e move o evento pelo arco. Mostra a hora em Michroma, a posição ("Baixo, no leste", "Alto no céu", "Abaixo do horizonte") e, no eclipse, a barra de Sol coberto, marcada como simulação.

**Cartão da sessão.** Nome do evento, quando começa, etiqueta de visibilidade, data, melhor horário em âmbar e dois botões (Avisar antes, Ver no céu).

**Botões.** Principal em âmbar; Aviso ligado com contorno âmbar; Contorno; Texto sublinhado; Perigo. 56 px de altura.

**Botão do Google.** Tema escuro oficial, G nas quatro cores, "Continuar com o Google".

**Campos, etiquetas, navegação, folhas, diálogos e aviso rápido.** Como na Versão A, com as cores desta versão; foco em âmbar.

### Movimento
- **O céu gira quando você navega:** avançar gira o céu um pouco; voltar desfaz; trocar de aba gira cerca de 26° para o lado da aba. O conteúdo desliza 56 px com desfoque e uma leve rotação.
- **O domo muda de tamanho** com suavidade exponencial entre as telas (uma única fonte de verdade em JavaScript move o recorte do céu, o horizonte e os pontos cardeais juntos).
- **As luzes se apagam:** na abertura e ao sair, uma luz quente de sala some em 2 s.
- **O evento sobe:** ao abrir o Detalhe, o evento nasce no leste e sobe pelo arco até o melhor horário em 1,6 s; se a pessoa mexer no relógio antes, a animação para.
- **Remover animações:** céu parado, sem cintilar, sem meteoros, domo troca de tamanho na hora e telas trocam por esmaecimento de 180 ms.

## Marca

Nome "Estrelário" decidido pela Luana em 30/12/2026; símbolo **Rastro**, escolhido por ela no mesmo dia. Arquivos, gerador e regras completas em `design/marca/` (README).

- **Símbolo:** quatro rastros de estrelas girando em volta do polo sul celeste, como numa foto de longa exposição, e uma estrela âmbar puxando o rastro de fora. É o mesmo céu que gira no domo. Para 32 px ou menos, o símbolo pequeno (dois rastros grossos).
- **Nome:** Red Hat Display Bold em curvas, espaço entre letras −1,2%, com o acento do á trocado por um meteoro âmbar. Nunca digitar o nome com a fonte: usar os arquivos.
- **Versões:** horizontal (principal), vertical, só o nome, símbolo e símbolo pequeno, cada uma para fundo escuro, fundo claro, branca e em tinta (#1A1450).
- **Cores sobre escuro:** lavanda #B0A0FF, violeta #8E6BFF, violeta suave #6F57D9, âmbar #FFB85C, texto #F2EFFF; céu do ícone #0D0A2C › #231862 › #4532A8. **Sobre claro:** tinta #1A1450, #5B3FD6, #7A5CF0, #A596F0, âmbar tinta #E8892B, papel #F7F5FF.
- **A regra do projetor vale na marca:** o âmbar fica só na estrela do rastro e no meteoro.
- **Respiro e tamanho:** 1x livre em volta (x = altura do E); horizontal a partir de 140 px, vertical 80 px, símbolo 40 px; abaixo de 32 px, símbolo pequeno.
- **Ícone:** Play 512 (`icone/estrelario-icone-play-512.png`), Expo 1024 (`icone/estrelario-icone-1024.png`), adaptativo com frente, fundo e monocromático em 1024 (`icone/adaptativo-*.png`, símbolo dentro da área segura de 66 dp) e ícone de notificação branco (`icone/notificacao-96.png`). Destaque da Play: `destaque/estrelario-destaque-1024x500.png`.
- **Não fazer:** esticar, trocar cores, girar, aplicar sombra ou brilho, redigitar o nome, usar a versão de fundo escuro em fundo claro.

## Do's and Don'ts

- Faça: um só domo por app, sempre o do local escolhido.
- Faça: mostrar a hora e a visibilidade sem rolar no Detalhe.
- Faça: chamar de simulação o que é simulação (cobertura do eclipse, posição no arco).
- Não faça: retratar uma cidade real no horizonte sem ter os dados dela.
- Não faça: âmbar em mais de uma ação por tela.
- Não faça: letreiro em Michroma para frases inteiras.
