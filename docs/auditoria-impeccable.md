# Auditoria do Impeccable (Android)

Auditoria técnica pelo método `audit` (versão nativa) do Impeccable, feita no código em 30/12/2026, depois que as telas Início, Calendário, Detalhe, Avisos e Ajustes entraram na `main`. Ainda não foi feita com o app rodando num aparelho: essa parte vem com a versão de teste e o [`roteiro-teste-celular.md`](roteiro-teste-celular.md).

A auditoria anterior (base do app, PR #26) deu 15/20.

## Nota

| # | Dimensão | Nota | Principal achado |
|---|---|---|---|
| 1 | Acessibilidade (TalkBack, fonte grande) | 3 | O domo escondia do TalkBack os botões de voltar (corrigido) |
| 2 | Desempenho | 3 | Céu animado pelo nativo; listas curtas, sem necessidade de lista virtual |
| 3 | Aparência e tema | 4 | Tokens do `DESIGN.md` em todas as telas; tema escuro único e completo |
| 4 | Padrões do Android | 3 | Abas Material 3, voltar do sistema e áreas seguras respeitados |
| 5 | Adaptação a telas | 3 | Trilho lateral em tablet (novo); conteúdo ainda estica em tablet deitado |
| **Total** | | **16/20** | **Bom** |

## Parece app de Android?

Sim. Navegação Material 3 (barra de 4 abas no celular, trilho lateral em tablet), voltar do sistema funcionando pela pilha de telas, folhas e diálogos do design system, ícones Material e áreas seguras aplicadas. Nada de controles copiados do iPhone.

## Achados

### Corrigidos nesta tarefa

- **[P0] Botões de voltar invisíveis para o TalkBack.** Telas de conta (`TelaDeConta`) e Trocar local (`EscolherLocalPage`). O `Domo` marcava tudo que ficava dentro dele como escondido do leitor de tela, inclusive os botões passados como filhos. Agora só o desenho do céu fica escondido; os botões continuam alcançáveis.
- **[P1] Barra de abas de celular em tablet.** `src/app/(abas)/_layout.tsx`. Em janelas de 600 dp ou mais (tablet, dobrável aberto, tela dividida larga) a navegação vira o trilho lateral do Material 3, com o rótulo embaixo do ícone. A regra fica em `src/hooks/useClasseDaJanela.ts`, pela largura da janela e não pelo modelo do aparelho.
- **[P1] Céu mais largo que a tela com o trilho.** `src/components/shared/Domo/Domo.tsx`. O domo usava a largura da janela; com o trilho ocupando 80 dp, o céu ficaria cortado à direita e o evento, o Leste e o Oeste sairiam do lugar. Agora ele mede a própria largura.

### Para conferir no aparelho

- **[P2] Conteúdo esticado em tablet deitado.** Início, Calendário, Avisos e Ajustes. Textos e listas ocupam a largura toda (até ~1.200 dp), com linhas longas demais para ler. Sugestão: limitar o conteúdo a ~640 dp centralizado, ou duas colunas no Início (sessão principal ao lado das próximas). Comando: `/impeccable adapt`, depois do teste num tablet.
- **[P2] Números cortados com fonte grande.** Círculos de data (`DataEmCirculo`, 58 dp fixos) e dias da grade do Calendário (48 dp fixos) têm altura de linha fixa; no maior tamanho de fonte o número pode ser cortado. Conferir no item "Fonte grande" do roteiro. Comando: `/impeccable harden`.
- **[P2] Tablet deitado.** O `app.json` trava o app em pé, mas o Android 16 deixa de seguir essa trava em telas grandes (600 dp ou mais) nos apps feitos para ele. O trilho e o domo medido já cobrem o caso; falta ver no aparelho se Início e Detalhe ficam bons deitados.

### Do design ainda não feito

- **[P3] Movimentos do `DESIGN.md`.** O céu girando na troca de aba e o evento subindo pelo arco ao abrir o Detalhe ainda não estão no código. O céu já respeita o "Remover animações" do Android. Comando: `/impeccable animate`.

## O que está bom

- Rótulos claros em português para o TalkBack, com papéis certos: abas, botões, cabeçalhos, o relógio do céu como controle ajustável (deslizar muda 15 minutos) e mensagens de carregamento lidas quando aparecem.
- Áreas de toque de 48 dp nos botões de ícone e nos dias do Calendário.
- Cores e medidas sempre pelos tokens; o âmbar fica só na ação principal.
- O giro das estrelas roda pelo nativo (`useNativeDriver`) e para quando o céu está claro ou com "Remover animações".

## Próximos passos

1. **[P2] `/impeccable adapt`:** largura máxima ou duas colunas em tablet deitado, depois de ver num tablet.
2. **[P2] `/impeccable harden`:** círculos de data e dias da grade com fonte grande, se o roteiro mostrar corte.
3. **[P3] `/impeccable animate`:** giro do céu na troca de aba e subida do evento no Detalhe.
4. **`/impeccable polish`:** passada final depois das correções do teste no celular.
