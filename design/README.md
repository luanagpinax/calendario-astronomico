# Estrelário · duas versões imersivas (29/12/2026)

Duas propostas novas de design system e protótipo clicável, feitas com o Impeccable a pedido da Luana em 29/12/2026: roxo, violeta e lilás como cor principal, sensação de navegar pelo espaço, animações suaves e fluidas e navegação simples. A direção anterior, Noite violeta, continua guardada fora deste repositório e não foi alterada. **Escolhida: Versão B · Planetário** (Luana, 28/12/2026). O `DESIGN.md` dela está na raiz do repositório e é a fonte do design; a Versão A e a Noite violeta ficam só como referência.

| | Versão A · Teto de estrelas | Versão B · Planetário |
|---|---|---|
| Ideia | O céu do ano como o teto do quarto coberto de estrelinhas que brilham no escuro | Cada tela é uma sessão de planetário sobre a sua cidade |
| Objeto herói | O próximo evento como um adesivo grande e aceso | O céu do seu local, com horizonte e o evento no arco |
| Luz de destaque | Fósforo (verde-limão claro), só para o que dá para ver e avisos acesos | Âmbar do projetor, só no melhor horário e no botão principal |
| Gesto de assinatura | Tocar num evento faz o adesivo flutuar até o detalhe e acender | Abrir um evento baixa as luzes e o evento sobe no céu; arrastar o relógio gira o céu |
| Navegar | Telas flutuam da profundidade; o teto desliza ao trocar de aba | O céu gira ao trocar de aba; o domo cresce e encolhe |
| Tipos | Unbounded + Figtree | Red Hat Display + Red Hat Text + Michroma |
| Tom dos textos | Íntimo: "Apague a luz", "Acender aviso", "Seu teto ainda está apagado" | Sessão guiada: "Sente-se. As luzes vão se apagar", "Próximas sessões", "Gire o céu" |
| Risco | Ideia mais nova; o verde-limão divide a cena com o violeta | É a direção mais familiar; outros apps de céu lembram planetário |

## Como abrir

Abra `versao-a-teto-de-estrelas/index.html` ou `versao-b-planetario/index.html` num navegador (Chrome, Edge ou Firefox). No computador o celular aparece numa moldura com um painel ao lado; no celular a tela ocupa tudo. O painel tem "Simular Remover animações" e "Voltar ao começo".

Fluxos clicáveis nas duas: Boas-vindas, Entrar (Google ou e-mail e senha, com erro), Criar conta (com erros), Esqueci a senha, Escolher o local (GPS ou busca, com busca vazia), Início, Detalhe do evento (com pedido de notificação, permitir ou negar), Calendário de jan a mar de 2027 (fases da Lua vistas do sul), Avisos (vazio e com avisos), Ajustes, Créditos das imagens, Sair e Excluir conta.

## Arquivos

- `inspiracoes.md`: o que deixa as três inspirações premium e como isso entrou em cada versão.
- `versao-*/DESIGN.md`: o design system de cada versão (cores, tipos, formas, componentes, movimento), no formato do Impeccable.
- `versao-*/index.html`, `styles.css`, `app.js`: o protótipo.
- `shared/core.js`: dados reais de 2027, cidades, fases da Lua, ícones e roteador, usados pelas duas.
- `imagens/`: fotos e animações da NASA com crédito (`imagens/CREDITOS.md`). `fonts/`: fontes do Google Fonts (licença OFL).
- Na raiz: `PRODUCT.md` (fatos do produto para o Impeccable) e `.impeccable/surfaces/` (a direção registrada de cada versão).
