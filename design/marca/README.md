# Marca do Estrelário

Símbolo **Rastro**, escolhido pela Luana em 30/12/2026, e o nome "Estrelário" (nome decidido por ela no mesmo dia).
Guia visual: canvas "Estrelário: marca e ícone" no canal de UI/UX do Claude Duet.

## O desenho
- **Símbolo:** quatro rastros de estrelas girando em volta do polo sul celeste, como numa foto de longa exposição, e uma estrela âmbar puxando o rastro de fora. Fala de tempo e ciclos (calendário) e do céu que gira no Planetário.
- **Símbolo pequeno:** dois rastros grossos e a estrela, para 32 px ou menos (notificação, favicon, ícone monocromático).
- **Nome:** Red Hat Display Bold em curvas, espaço entre letras −1,2%, com o acento do á trocado por um meteoro âmbar. Nunca digitar o nome com a fonte.

## Arquivos
- `logo/`: assinatura horizontal (principal), vertical e só o nome, cada uma em 4 cores: `sobre-escuro`, `sobre-claro`, `branco`, `tinta`. SVG e PNG transparente.
- `simbolo/`: símbolo e símbolo pequeno nas mesmas 4 cores.
- `icone/`: `estrelario-icone-play-512.png` (Play Store, opaco), `estrelario-icone-1024.png` (campo `icon` do Expo), `adaptativo-frente-1024.png`, `adaptativo-fundo-1024.png`, `adaptativo-monocromatico-1024.png` (campos `android.adaptiveIcon` do Expo: foregroundImage, backgroundImage, monochromeImage), `notificacao-96.png` (ícone branco dos avisos, 24 dp), prévias em círculo, quadrado arredondado e área segura.
- `destaque/estrelario-destaque-1024x500.png`: imagem de destaque da Play.
- `guia/`: diagrama do respiro e exemplos de uso errado.
- `gerador/`: scripts que geram tudo (Python + fontTools; PNG com `@resvg/resvg-js`). `python3 gerador/final.py <pasta>`; fontes em `fontes/` (ou `MARCA_FONTES`).

## Regras
- **Respiro:** x = altura do E maiúsculo do nome; pelo menos 1x livre em volta da assinatura. Símbolo sozinho: 1/4 da largura dele.
- **Tamanho mínimo:** horizontal 140 px (30 mm), vertical 80 px (20 mm), símbolo 40 px (10 mm); abaixo de 32 px, símbolo pequeno (até 16 px, 5 mm).
- **Cores sobre escuro:** céu do ícone #0D0A2C › #231862 › #4532A8; lavanda #B0A0FF (rastro de fora e centro); violeta #8E6BFF (rastros do meio); violeta suave #6F57D9 (rastro de dentro); âmbar #FFB85C (estrela e meteoro); texto #F2EFFF (nome); plateia #07061A (fundo).
- **Cores sobre claro:** papel #F7F5FF; tinta #1A1450 (nome e versão de uma cor); violeta forte #5B3FD6; violeta médio #7A5CF0; lilás #A596F0; âmbar tinta #E8892B.
- **Âmbar:** só na estrela do rastro e no meteoro do acento (a luz do projetor do Planetário).
- **Tipografia de apoio:** Red Hat Text 400/600 para frases; Michroma com espaço largo só em rótulos curtos ("Calendário do céu").
- **Não fazer:** esticar ou achatar; trocar cores; girar; sombra, brilho, contorno ou degradê; redigitar o nome em outra fonte ou tirar o meteoro; usar a versão de fundo escuro em fundo claro.
- **Ícone adaptativo:** símbolo todo dentro da área segura de 66 dp (círculo de raio 313 px em 1024).
- `fontes/`: Red Hat Display, Red Hat Text e Michroma em TTF, convertidas de `design/fonts/` (licença SIL Open Font License).
