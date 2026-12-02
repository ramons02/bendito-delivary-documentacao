# Plano de Implementação: Cardápio para enviar ao cliente

**Identificador da funcionalidade**: `023-cardapio-para-enviar` | **Ramo de trabalho**: `docs/hu-023-cardapio-para-enviar` | **Data**: 2026-12-02 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/023-cardapio-para-enviar/spec.md`

## Resumo

Esta história acrescenta à aba Cardápio a seção `Cardápio para enviar`: a prévia do texto com os itens ativos em ordem alfabética, com nome e preço, terminada pelo lema, o link `Abrir no WhatsApp` (`wa.me` sem número) e o botão `Copiar cardápio`. É só front-end: o texto é montado na tela a partir da lista que a `CardapioPage` da spec 014 já lê e mantém, sem rota, tabela nem migration. A entrega traz a função pura `textoCardapio`, o uso de `linkWhatsApp(null, texto)` da spec 021 para o link sem número, a extração da comparação de nomes da spec 014 para uma função compartilhada (`compararItensPorNome`), o componente `CardapioParaEnviar`, a ligação dele na `CardapioPage`, os testes Vitest e Playwright, o ajuste dos testes de tela da spec 014 que procuram itens pelo texto e o alinhamento do protótipo.

## Contexto Técnico

- **Linguagem e versão**: JavaScript com React 19 no front-end. Nada no back-end.
- **Dependências principais**: React com Vite. Nenhuma dependência nova.
- **Armazenamento**: nenhum. O texto não é guardado; a lista vem da spec 014.
- **Testes**: Vitest para as funções puras, o componente e a página; Playwright em computador e em largura de celular.
- **Plataforma alvo**: aplicação web responsiva, no balcão, em computador, tablet e celular.
- **Tipo de projeto**: aplicação web; esta história só muda o `bendito-delivary-app` e o protótipo do `bendito-delivary-documentacao`.
- **Metas de desempenho**: o cardápio tem dezenas de itens; o texto é recalculado a cada renderização da seção, sem custo perceptível. Sem meta numérica.
- **Restrições**: nenhum pedido ao servidor ao abrir ou copiar; nenhum texto novo além dos do protótipo validado; mesma ordem alfabética da lista; nenhuma API paga do WhatsApp (Artigo II).
- **Escala e âmbito**: um caixa, um restaurante, um administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end sem mudança: nenhuma classe, rota ou migration (Artigos VI e XII)
- [x] Plano de testes: Vitest e Playwright em computador e em largura de celular, no mesmo pedido de merge do código que cobrem; sem teste de API porque nenhuma rota muda (Artigo XI)
- [x] Escopo: "cardápio em texto para copiar" e links `wa.me` sem custo estão no Artigo II; sem API paga nem envio automático
- [x] Regra de negócio do Artigo VIII: "O texto do cardápio lista só itens ativos, com nome e preço"; abrir e copiar não alteram o cardápio nem o caixa
- [x] Identidade e redação: lema `Feito no dia, feito com amor!` (Artigo III), textos sem emoji, sem travessão, sem código de história e com acentuação correta (Artigos IV e VII)
- [x] Artefatos alinhados: a regra está na constituição, na HU-023 e no protótipo; as divergências do protótipo são corrigidas por tarefa com teste (Artigo IX)
- [x] Impacto de versão: proposta de MINOR, funcionalidade nova compatível. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 019. A implementação vem depois das HU-001 a HU-022, na ordem da numeração. Desta história dependem de fato a spec 014 (aba, lista, serviço, ordem) e a spec 021 (botão de copiar).

Observação sobre os nomes das specs vizinhas: da spec 014, já mesclada, vêm a `CardapioPage` (`src/pages/CardapioPage.jsx`, T028 dela), com a lista em `useReducer` e os estados de carregamento e falha; o `cardapioService.listar({ incluirInativos })` (`src/services/cardapioService.js`); o `src/utils/itemCardapio.js` (T009 dela); o `src/constants/cardapio.js` (T008 dela); o preço como texto decimal com ponto (`"28.00"`); e a ordem `Intl.Collator('pt-BR', { sensitivity: 'base' })` com empate pelo `id`. Da spec 021 vêm o botão de copiar e a função de cópia (`BotaoCopiar` em `src/components/BotaoCopiar.jsx` e `copiarTexto(texto, recipiente)` em `src/utils/copiar.js`; fora de janela, o campo temporário do modo alternativo vai para `document.body`) e `linkWhatsApp(telefone, texto)` em `src/utils/whatsapp.js`, que com telefone nulo devolve `https://wa.me/?text=` mais o texto codificado. Da spec 022 esta história não usa nada.

Observação sobre o que muda na spec 014: (1) a comparação de nomes sai de dentro da `CardapioPage` para `compararItensPorNome` em `src/utils/itemCardapio.js`, sem mudar a ordem (T004); (2) a `CardapioPage` passa a renderizar a seção (T008); (3) os textos do FR-024, das Assumptions, do contrato e do modelo de dados da spec 014 que diziam que a HU-023 lê a relação de ativos passam a dizer que ela usa a lista da aba, ajustados neste mesmo pedido de merge de documentação; (4) as tarefas de teste da spec 014 ganham nota sobre a seção.

Observação sobre os testes existentes que esta história quebra:

- Playwright da spec 014 (`cardapio-cadastro-desktop.spec.js`, `cardapio-cadastro-mobile.spec.js`, `cardapio-edicao-desktop.spec.js`, `cardapio-edicao-mobile.spec.js`, `cardapio-situacao-desktop.spec.js`, `cardapio-situacao-mobile.spec.js`, `cardapio-pedido-desktop.spec.js` e `cardapio-pedido-mobile.spec.js`): toda busca de item por texto na página inteira passa a achar também a prévia, que repete o nome e o preço dos ativos, e falha pelo modo estrito. A busca passa para dentro da lista `Itens do cardápio`, sem mudar o que cada teste confere (T009).
- Vitest da spec 014 (`CardapioPage.test.jsx`): a página passa a renderizar a seção depois da leitura; as buscas por texto exato não acham o `<pre>`, mas buscas por expressão regular ou por contagem de botões e links da página podem achar. O arquivo é conferido e ajustado do mesmo jeito (T009).
- Os demais testes unitários da spec 014 (das funções de validação, do serviço, do formulário e da linha do item) não renderizam a página e não mudam. O teste das funções de `src/utils/itemCardapio.js` continua valendo com a função nova no mesmo arquivo de produção; a função nova é testada em `textoCardapio.test.js` (T002).
- Nenhum teste da API muda.

Observação sobre o protótipo: o protótipo validado tem a seção em `prototipo/src/componentes/Cardapio.jsx`, o texto em `textoCardapio` de `prototipo/src/utils.js`, o botão em `prototipo/src/componentes/BotaoCopiar.jsx` e testes no bloco `Cardápio para enviar` do teste Playwright do cardápio do protótipo. Divergências da spec, corrigidas no protótipo por T012 e testadas por T013 (Artigos IX e XI). Protótipo alinhado na consolidação do lote (decisão do responsável em 01/12/2026): T012 e T013 cumpridas. Eram: (1) sem itens ativos, o protótipo mostrava o título, duas linhas vazias e o lema, e a HU pede só o título; (2) o link desativado mantinha o endereço e só era bloqueado por estilo (`pointer-events: none`), de modo que `Enter` pelo teclado ainda abria o WhatsApp; (3) o preço no texto usava o espaço não separável do `Intl.NumberFormat`, e a spec usa espaço comum; (4) a ordem usa `localeCompare` sem desempate pelo identificador, sem efeito visível na massa do protótipo e por isso não alterada. Os textos da seção (`Cardápio para enviar`, o texto de ajuda, `Abrir no WhatsApp`, `Copiar cardápio`, `Copiado`, `Não foi possível copiar`) e a posição da seção não mudam.

Observação sobre a entrega: dois pedidos de merge, cada um com os testes do código que leva. O primeiro, no `bendito-delivary-app`, leva T001 a T011, T014 e T015 e executa os cenários 1 a 7 do guia rápido. O segundo é o pedido de merge de consolidação do lote 020 a 023, no `bendito-delivary-documentacao`, que leva o alinhamento do protótipo (T012 e T013) e executa o cenário 8; ele não depende do primeiro. Nenhuma tarefa condicionada de outra spec cabe a esta história.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/023-cardapio-para-enviar/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── tela-cardapio-para-enviar.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-app/
├── src/
│   ├── constants/
│   │   └── cardapio.js (alterado: textos da seção)
│   ├── utils/
│   │   ├── itemCardapio.js (alterado: compararItensPorNome)
│   │   └── textoCardapio.js (novo)
│   ├── components/
│   │   └── CardapioParaEnviar.jsx (novo)
│   └── pages/
│       └── CardapioPage.jsx (alterado: comparação extraída e seção)
└── tests/
    ├── unit/
    │   ├── textoCardapio.test.js (novo)
    │   ├── CardapioParaEnviar.test.jsx (novo)
    │   ├── CardapioPageEnvio.test.jsx (novo)
    │   └── CardapioPage.test.jsx (da spec 014, conferido)
    └── e2e/
        ├── cardapio-envio-desktop.spec.js (novo)
        ├── cardapio-envio-mobile.spec.js (novo)
        ├── cardapio-cadastro-desktop.spec.js (da spec 014, busca na lista)
        ├── cardapio-cadastro-mobile.spec.js (da spec 014, busca na lista)
        ├── cardapio-edicao-desktop.spec.js (da spec 014, busca na lista)
        ├── cardapio-edicao-mobile.spec.js (da spec 014, busca na lista)
        ├── cardapio-situacao-desktop.spec.js (da spec 014, busca na lista)
        ├── cardapio-situacao-mobile.spec.js (da spec 014, busca na lista)
        ├── cardapio-pedido-desktop.spec.js (da spec 014, busca na lista)
        └── cardapio-pedido-mobile.spec.js (da spec 014, busca na lista)

bendito-delivary-documentacao/prototipo/
├── src/utils.js (alterado: textoCardapio)
└── src/componentes/Cardapio.jsx (alterado: link desativado sem endereço)
```

**Decisão de estrutura**: nenhum módulo novo. O componente fica em `components/`, as funções puras em `utils/`, os textos no arquivo de constantes do cardápio da spec 014.

**Componente**: `CardapioParaEnviar` recebe `itens`, calcula `texto = textoCardapio(itens)` e `temAtivo`, e renderiza a `section` rotulada pelo título, o texto de ajuda, o `<pre>`, o link e o botão de copiar da spec 021, como no [contrato](./contracts/tela-cardapio-para-enviar.md). Sem estado próprio e sem chamada de serviço.

**Página**: a `CardapioPage` renderiza a seção depois do formulário e da lista, na largura inteira da aba, só quando o estado da leitura é de sucesso, e passa a mesma lista de itens gravados que a lista usa.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-023 (esta) | Texto do cardápio, prévia, link `wa.me` sem número, estado desativado, ligação na página | Cadastro, leitura e ordem dos itens |
| HU-014 | Aba Cardápio, lista, leitura, carregamento e falha, preço em texto, ordem alfabética | A seção de envio |
| HU-021 | Botão de copiar com `Copiado`, função de cópia, mensagens do pedido e link com o número do cliente | O link sem número e o texto do cardápio |
| HU-022 | Comanda em texto para copiar | Nada desta história |
| HU-013 | Sessão e proteção das rotas | Nada novo: nenhuma rota nova |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa.
