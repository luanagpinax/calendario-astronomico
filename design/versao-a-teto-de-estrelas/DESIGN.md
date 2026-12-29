---
name: Estrelário · Versão A · Teto de estrelas
description: O céu do ano como o teto do quarto coberto de estrelinhas que brilham no escuro.
colors:
  teto-fundo: "#110930"
  teto: "#1A1042"
  teto-alto: "#24165C"
  teto-topo: "#301F74"
  linha: "#4B3A92"
  borda-campo: "#8A7BC8"
  giz: "#D9CCFF"
  giz-fosco: "#9E8DD8"
  texto: "#F4EFFF"
  apoio: "#C4B8EE"
  violeta: "#7B4DFF"
  violeta-claro: "#A98BFF"
  fosforo: "#D8FF8A"
  fosforo-fundo: "#2C3A1E"
  parcial: "#FFD38A"
  parcial-fundo: "#3D2E17"
  erro: "#FFB4BE"
  erro-fundo: "#44152A"
  perigo: "#C2283A"
typography:
  tela:
    fontFamily: "Unbounded, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: "38px"
    letterSpacing: "-0.02em"
  heroi:
    fontFamily: "Unbounded, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    lineHeight: "40px"
    letterSpacing: "-0.02em"
  secao:
    fontFamily: "Unbounded, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: "26px"
  numero:
    fontFamily: "Unbounded, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 500
    lineHeight: "48px"
    fontFeature: "tnum"
  corpo:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  apoio:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  rotulo:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "18px"
rounded:
  campo: "16px"
  linha: "22px"
  adesivo: "28px"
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
    backgroundColor: "{colors.giz}"
    textColor: "{colors.teto-fundo}"
    rounded: "{rounded.pilula}"
    height: "56px"
    padding: "0 26px"
  botao-aceso:
    backgroundColor: "{colors.fosforo-fundo}"
    textColor: "{colors.fosforo}"
    rounded: "{rounded.pilula}"
    height: "56px"
  botao-contorno:
    textColor: "{colors.texto}"
    rounded: "{rounded.pilula}"
    height: "56px"
  etiqueta-visivel:
    backgroundColor: "{colors.fosforo-fundo}"
    textColor: "{colors.fosforo}"
    rounded: "{rounded.pilula}"
    height: "28px"
  etiqueta-parcial:
    backgroundColor: "{colors.parcial-fundo}"
    textColor: "{colors.parcial}"
    rounded: "{rounded.pilula}"
    height: "28px"
  campo:
    backgroundColor: "{colors.teto-fundo}"
    textColor: "{colors.texto}"
    rounded: "{rounded.campo}"
    height: "56px"
  aba-ativa:
    backgroundColor: "{colors.violeta}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pilula}"
    size: "64px 32px"
---

# Design System: Estrelário · Versão A "Teto de estrelas"

Criado em 29/12/2026 com o Impeccable (rodada sem desafiantes, ver `.impeccable/surfaces/`). Uma das duas versões imersivas para a Luana escolher. A direção Noite violeta (28/12/2026) segue guardada e não foi alterada.

## Overview

**Creative North Star: "O teto do quarto que vira céu"**

Muita gente cresceu com estrelinhas que brilham no escuro coladas no teto. Elas acumulam luz e, quando a luz apaga, brilham devagar até sumir. Esta versão usa essa memória para o céu do ano: o fundo é um teto violeta fosco, cada evento é um adesivo recortado, e o que a pessoa pode ver e os avisos que ela acendeu brilham em fósforo. O resto descansa em lavanda-giz.

A navegação é a padrão do Android (barra de 4 abas, Voltar do sistema, folhas e diálogos do Material 3). A imersão vem de quatro coisas só: a paleta, a tipografia, a densidade calma e um gesto de assinatura, o adesivo que flutua e acende.

Recusado: painel cinza com uma cor de destaque, gradiente roxo genérico, neon com bordas brilhando em tudo.

**Key Characteristics:**
- Fundo violeta profundo com grão fino e estrelinhas que flutuam devagar.
- Uma luz só, o fósforo, reservada para "dá para ver daqui" e para aviso aceso.
- Adesivos grandes com a forma do evento (Lua, anel do eclipse, meteoro) como objeto herói.
- Telas com poucos elementos e muito respiro; horário sempre visível sem rolar.

## Colors

Violeta comprometido: o teto ocupa a tela inteira, a lavanda-giz desenha os objetos e o fósforo é a única luz.

### Primary
- **Teto** (#1A1042) e **Teto fundo** (#110930): fundo de todas as telas, num gradiente com manchas de #2B1A6E no alto.
- **Violeta** (#7B4DFF): seleção e indicador da aba ativa. Texto branco em cima: 4,8:1.

### Secondary
- **Giz** (#D9CCFF): adesivos apagados, botão principal (texto #110930, 12,7:1).
- **Fósforo** (#D8FF8A): etiqueta "Visível daqui", aviso aceso, melhor horário. Sobre #2C3A1E: 10,7:1.

### Neutral
- **Texto** (#F4EFFF, 15,6:1 sobre o teto) e **Apoio** (#C4B8EE, 9,6:1).
- **Linha** (#4B3A92) para contornos de cartões; **Borda de campo** (#8A7BC8, 5,2:1) para campos e botões de contorno.

### Estados
- Parcial: #FFD38A sobre #3D2E17. Não visível: texto de apoio com contorno, sem preenchimento.
- Erro: #FFB4BE sobre #44152A. Perigo (só Excluir conta): #C2283A com texto branco.

### Named Rules
**A regra da luz única.** Só brilha o que a pessoa pode ver ou o aviso que ela acendeu. Se tudo brilha, nada avisa.
**A regra do texto sempre junto.** Visibilidade nunca é só cor: a etiqueta sempre diz "Visível daqui", "Parcial daqui" ou "Não dá para ver daqui".

## Typography

**Títulos e números:** Unbounded (600, e 500 nos números), larga e arredondada como um adesivo recortado.
**Texto:** Figtree (400 a 700), legível em tela pequena e no escuro.

### Hierarchy
- **Herói** (600, 34/40, -0,02em): nome do próximo evento no Início.
- **Tela** (600, 30/38): título de cada tela.
- **Seção** (600, 19/26): "Depois, no seu céu", "Quando avisar".
- **Número** (500, 44/48, números tabulares): contagem regressiva e melhor horário.
- **Corpo** (400, 16/24), **Apoio** (400, 14/20), **Rótulo** (600, 13/18, o menor tamanho do app).

No app, usar sp para seguir o tamanho de fonte do sistema.

## Layout

Coluna única com margem lateral de 20 px. Barra superior de 56 px (botão do local em pílula à esquerda, avatar à direita). O herói do Início ocupa o primeiro terço com o adesivo de 216 px. Listas com linhas de 76 px e 6 px entre elas. Espaços: 4, 8, 12, 16, 20, 24, 32; mais espaço acima de um título do que abaixo dele. Barra de abas de 80 px mais a área de gestos; o conteúdo rola por baixo dela.

## Elevation & Depth

Profundidade por camadas, não por sombra: o teto vivo atrás, o conteúdo à frente, a barra de abas com desfoque. Sombras só como brilho com deslocamento: botão principal `0 10px 30px -14px rgba(217,204,255,.8)`; aviso aceso `0 0 34px -8px rgba(216,255,138,.6)`. Folhas sobem sobre véu `rgba(6,3,20,.66)`.

## Shapes

Adesivos com cantos arredondados de recorte (traço redondo nas pontas da estrela). Cartões e linhas com 22 px, adesivo e foto com 28 px, folha inferior com 30 px no topo, botões em pílula, botões só de ícone redondos de 48 px com contorno fino.

## Components

**Adesivo (componente de assinatura).** SVG com duas camadas: o corpo em giz e uma cópia desfocada em fósforo que é o brilho. Estados: apagado (brilho 0), fosco (#9E8DD8, para evento que não dá para ver), aceso (brilho respirando entre 55% e 85% em 5 s), carregando (brilho a 100% que cai em 2,6 s). Formas: estrela, superlua, anel do eclipse, eclipse penumbral, Lua nova, meteoro e Lua em fase (vista do sul).

**Botões.** Principal em giz; Aviso aceso em fósforo com contorno e brilho; Contorno; Texto; Perigo. 56 px de altura, área de toque de 48 px ou mais. Pressionado: escala 0,97.

**Botão do Google.** Tema escuro oficial (#131314, borda interna #8E918F, texto #E3E3E3), G nas quatro cores sobre círculo branco, "Continuar com o Google". Nunca em violeta.

**Etiquetas de visibilidade.** Pílula de 28 px com ícone e texto.

**Campos.** 56 px, fundo do teto, borda #8A7BC8, foco em giz com anel de 4 px; erro com borda e mensagem em #FFB4BE embaixo do campo.

**Navegação.** Barra de navegação Material 3 com 4 destinos (Início, Calendário, Avisos, Ajustes) e indicador em pílula violeta de 64 x 32.

**Folha inferior, diálogo do sistema e aviso rápido.** Folha em #24165C com alça; diálogos de permissão com a cara do Android; aviso rápido claro acima da barra de abas.

### Movimento
- **Flutuar entre telas:** a tela nova chega de baixo e da profundidade (34 px, escala 0,975, desfoque 10 px) em 750 ms com `cubic-bezier(.16,1,.3,1)`; a antiga sobe e se desfaz em 380 ms. Voltar inverte o sentido.
- **Abas:** deslizam de lado com desfoque, e o teto inteiro desliza junto em paralaxe (34 px por aba).
- **O adesivo voa até o detalhe:** o adesivo tocado faz uma curva até o topo do Detalhe em 820 ms e acende ao chegar; o resto do Detalhe entra em sequência curta.
- **Apagar a luz:** na abertura e ao sair da conta, uma luz lilás se apaga em 1,6 s e as estrelinhas aparecem.
- **Teto vivo:** estrelinhas derivam alguns pixels e, de tempos em tempos, uma acende e apaga devagar.
- **Remover animações:** sem deriva, sem voo e sem paralaxe; telas trocam por esmaecimento de 180 ms e o adesivo aparece já aceso, parado.

## Do's and Don'ts

- Faça: um adesivo herói por tela, no máximo.
- Faça: horário e visibilidade sempre na primeira dobra do Detalhe.
- Faça: fotos reais com crédito logo abaixo, nunca texto em cima da foto.
- Não faça: brilho fósforo em decoração, títulos ou ícones neutros.
- Não faça: rótulo pequeno acima de título (eyebrow).
- Não faça: logo ou marca desenhada enquanto o nome não estiver decidido.
