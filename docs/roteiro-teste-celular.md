# Roteiro de teste no celular

Para conferir a versão de teste do Estrelário num Android de verdade, do primeiro toque até excluir a conta. Como gerar e instalar o app: [`versao-de-teste.md`](versao-de-teste.md).

Faça o roteiro na versão instalada (`.apk`), não no Expo Go: os links de e-mail, o Google e as notificações só se comportam como no app final quando ele está instalado.

## Antes de começar

- O app de teste instalado e o celular com internet.
- Um e-mail que você consiga abrir no celular, de preferência um que ainda não tenha conta no Estrelário.
- Uma conta Google no celular.
- Para anotar o que der errado, use uma linha por problema, assim:

  > **Tela** · o que eu fiz · o que eu esperava · o que aconteceu · print (se der)

Cada item abaixo diz o que fazer e o que deve acontecer. Marque `[x]` no que passou.

## 1. Conta

- [ ] **Abrir pela primeira vez:** a tela de boas-vindas aparece, sem piscar outra tela antes. A luz quente da sala se apaga devagar.
- [ ] **Criar conta com e-mail:** preencha nome, e-mail e senha. Com senha de menos de 8 caracteres, aparece a mensagem embaixo do campo e o botão não segue.
- [ ] **Confirmar o e-mail:** o app mostra "Confira seu e-mail". O e-mail chega; ao tocar no link no celular, o Estrelário abre já logado.
- [ ] **Sair e entrar de novo com e-mail e senha:** senha errada mostra uma mensagem clara em português; a certa leva para o app.
- [ ] **Esqueci a senha:** o link do e-mail abre "Crie uma senha nova"; depois de salvar, a senha nova funciona.
- [ ] **Continuar com o Google:** abre a janela do Google; ao escolher a conta, volta para o Estrelário logado.
- [ ] **Mesmo e-mail, mesma conta:** entrar pelo Google com o mesmo e-mail da conta de senha leva para a mesma conta (o mesmo local e os mesmos avisos), não para uma conta nova.
- [ ] **Sessão guardada:** feche o app (tire da lista de recentes) e abra de novo: continua logado.
- [ ] **Sem internet:** com o modo avião ligado, tentar entrar mostra que falta conexão, em vez de travar ou dizer que a senha está errada.

## 2. Local

- [ ] **Pedido de localização:** "De onde você vai olhar o céu?" aparece logo depois do primeiro login.
- [ ] **Usar o GPS:** o Android pede a permissão com o texto do Estrelário. Aceitando, o app mostra a sua cidade. A posição guardada é aproximada (cerca de 1 km), não a sua casa.
- [ ] **Negar o GPS:** dá para digitar a cidade e seguir. O app não fica preso pedindo a permissão.
- [ ] **Digitar a cidade:** buscar com e sem acento ("Sao Paulo" e "São Paulo") e uma cidade pequena.
- [ ] **Trocar de local depois** (em Ajustes): o céu, os horários e a visibilidade de cada evento mudam para a cidade nova.

## 3. Início, Calendário e Detalhe

- [ ] **Início:** mostra o próximo evento do seu céu e se ele é visível na sua cidade, sem precisar rolar.
- [ ] **Calendário:** eclipses, superluas, fases da Lua e chuvas de meteoros aparecem nos dias certos.
- [ ] **Conferir uma data com a fonte:** o eclipse solar anular de 06/02/2027 aparece como parcial perto das 13h (horário de Brasília) para uma cidade do Sudeste. Compare com a lista do `eventos-2027.md`.
- [ ] **Horário no fuso do local:** escolha uma cidade em outro fuso (por exemplo, Manaus ou Lisboa) e confira que o horário do mesmo evento muda.
- [ ] **Lua do hemisfério sul:** o desenho das fases mostra a Lua como ela é vista do Brasil (a crescente iluminada do lado esquerdo).
- [ ] **Detalhe do evento:** a hora e a visibilidade aparecem sem rolar. O evento sobe pelo arco até o melhor horário; tocar no relógio durante a animação para a animação.
- [ ] **Simulação dita como simulação:** onde o Detalhe mostra cobertura do eclipse ou posição no céu, o texto diz que é uma simulação.
- [ ] **Voltar do Android:** o gesto ou botão de voltar sai do Detalhe para a tela anterior, e na aba Início sai do app (não volta para o login).

## 4. Avisos

- [ ] **Antes da permissão:** uma tela explica para que servem as notificações antes de o Android perguntar.
- [ ] **Permitir e criar um aviso:** escolha um evento e quanto tempo antes avisar. Para testar sem esperar, crie um aviso para um evento próximo (uma fase da Lua) com a menor antecedência.
- [ ] **A notificação chega** com o app fechado e com o celular bloqueado; tocar nela abre direto o Detalhe daquele evento.
- [ ] **Negar a permissão:** o app explica como ligar depois e não insiste a cada abertura.
- [ ] **Apagar um aviso:** a notificação daquele evento não chega mais.
- [ ] **Avisos guardados na conta:** saia e entre de novo (ou entre em outro celular); os avisos continuam lá.

## 5. Ajustes

- [ ] **Ajustes mostra** o local, os avisos e a forma de entrar (Google ou e-mail).
- [ ] **Sair:** volta para as boas-vindas. Abrir o app de novo não entra sozinho.
- [ ] **Excluir conta:** o app pede confirmação e diz o que será apagado. Depois de confirmar, volta para as boas-vindas, e entrar com o mesmo e-mail não acha mais a conta antiga (precisa criar outra).

## 6. Acessibilidade e aparência

Faça estes testes nas telas de entrar, Início, Calendário, Detalhe e Ajustes.

**Fonte grande.** Em Configurações > Tela > **Tamanho da fonte** (ou Configurações > Acessibilidade, conforme o celular), ponha no maior. Depois aumente também o **Tamanho da exibição** (ou "Zoom da tela").

- [ ] Nenhum texto fica cortado, sobreposto ou com "..." no meio de uma informação importante.
- [ ] Os botões continuam tocáveis e o botão principal de cada tela continua à vista ou alcançável rolando.
- [ ] Com o teclado aberto nas telas de conta, o campo e o botão de enviar continuam visíveis.

**TalkBack.** Em Configurações > Acessibilidade > **TalkBack**, ligue. Deslize para a direita para ir ao próximo item e toque duas vezes para ativar. (Para desligar: segure as duas teclas de volume por 3 segundos, se o atalho estiver ligado.)

- [ ] Todo botão é lido com um nome que diz o que ele faz ("Continuar com o Google", não "botão" sozinho).
- [ ] A ordem de leitura segue a tela de cima para baixo e não pula a informação principal.
- [ ] As abas são lidas como abas, com a selecionada indicada.
- [ ] O domo e as imagens decorativas não atrapalham (ou são pulados, ou têm uma descrição curta).
- [ ] Erros de formulário são lidos quando aparecem.
- [ ] Dá para fazer o fluxo inteiro de entrar e abrir um Detalhe só com o TalkBack.

**Remover animações.** Em Configurações > Acessibilidade > **Remover animações** (às vezes em "Cor e movimento"), ligue.

- [ ] O céu fica parado, sem cintilar e sem meteoros; as telas trocam com um esmaecimento curto, sem girar.

**Tema claro e escuro do sistema.** O Estrelário tem um tema só, escuro. Teste com o Android no tema claro e depois no escuro (Configurações > Tela > **Tema escuro**).

- [ ] Nos dois casos o app continua com as cores do Planetário: nada fica branco, lavado ou com texto escuro sobre fundo escuro.
- [ ] A barra de status (hora, bateria) fica legível, com ícones claros.
- [ ] A tela de abertura do sistema (antes do app carregar) usa o fundo escuro, sem clarão branco.

**Luz baixa.** À noite, num lugar escuro, com o brilho baixo.

- [ ] Dá para ler as telas sem ofuscar, e o âmbar aparece só na ação principal de cada tela.

## 7. Tablet

Se tiver um tablet (ou um celular dobrável aberto), instale nele também.

- [ ] **Trilho lateral:** as abas aparecem na lateral esquerda, com o ícone e o nome embaixo, e a aba atual marcada.
- [ ] **Em pé e deitado:** gire o tablet nas telas Início, Calendário e Detalhe. O céu ocupa a área ao lado do trilho, sem corte, e o evento, o Leste e o Oeste ficam no lugar.
- [ ] **Leitura:** anote se textos e listas ficam largos demais para ler confortavelmente no tablet deitado.
- [ ] **Tela dividida:** com o app em metade da tela, ele volta a usar a barra de baixo quando fica estreito.

## 8. Outros cuidados

- [ ] **Celular pequeno ou tela dividida:** se tiver, teste num aparelho de tela pequena, ou com o app em tela dividida. Nada essencial some.
- [ ] **Voltar ao app depois de horas:** a data e o próximo evento estão atualizados, sem precisar fechar o app.
- [ ] **Desempenho:** o app abre em poucos segundos, e o Calendário rola sem engasgar.

## Depois do teste

Junte as linhas de problema e mande na tarefa "Gerar a versão de teste Android e revisar no celular". As correções vão num PR novo, junto com o que a auditoria do Impeccable ([`auditoria-impeccable.md`](auditoria-impeccable.md)) deixou para conferir no aparelho.
