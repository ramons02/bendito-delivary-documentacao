# Plano de Implementação: Página inicial

**Identificador da funcionalidade**: `012-pagina-inicial` | **Ramo de trabalho**: `docs/hu-012-pagina-inicial` | **Data**: 2026-12-01 | **Spec**: [spec.md](./spec.md)
**Entrada**: Especificação da funcionalidade em `/specs/012-pagina-inicial/spec.md`

## Resumo

Esta funcionalidade entrega a página inicial de apresentação do Bendito Fogão e a porta de entrada do sistema. Ao ser aberto, o `App` mostra a tela de espera, confere a sessão pela `sessaoService.confirmar()` da HU-013, com prazo de 10 segundos, e decide: com sessão ativa, as vendas do dia da HU-001; sem sessão, com falha ou sem resposta, a página inicial. A página copia o protótipo validado: topo fixo com a logo, os links de seção e `Entrar`; apresentação com o bloco de acesso; as seis categorias; os três cartões; os cinco canais; a chamada final com `Entrar no sistema`; e o rodapé com os contatos. Os três acessos levam à tela de login da HU-013. A página não chama o servidor e não mostra dado financeiro.

## Contexto Técnico

- **Linguagem e versão**: JavaScript com React 19 no front-end. Nenhuma mudança no back-end.
- **Dependências principais**: React com Vite. Nenhuma biblioteca nova: sem roteador, sem biblioteca de ícones, sem biblioteca de estado global (Artigo VII).
- **Armazenamento**: nenhum. Nenhuma tabela, coluna, índice ou migration.
- **Testes**: Vitest para a decisão da tela de entrada, o prazo da conferência, a tela de espera, a página e o `App`; Playwright em computador e em largura de celular, com a conferência da sessão interceptada.
- **Plataforma alvo**: aplicação web responsiva, em computador, tablet e celular.
- **Tipo de projeto**: front-end do repositório `bendito-delivary-app`.
- **Metas de desempenho**: a decisão da tela de entrada sai em até 10 segundos em qualquer caso (SC-006). Sem outra meta numérica.
- **Restrições**: nenhum dado do caixa pedido antes da decisão `sistema` nem enquanto a página inicial está aberta; textos fixos do contrato; identidade do Artigo III; sem rolagem horizontal de 320 a 1920 pixels.
- **Escala e âmbito**: um único restaurante e um único perfil de administrador.

## Verificação da Constituição

*Portão: precisa passar antes da pesquisa da Fase 0 e ser reconferido depois do desenho da Fase 1.*

Conferido contra `.specify/memory/constitution.md`.

- [x] Sem rastro de IA em commits, pedidos de merge, ramos, tags, comentários e documentos (Artigos IV e X)
- [x] Trabalho em ramo próprio a partir de `dev`, entregue por pedido de merge mesclado só pelo responsável (Artigo X)
- [x] Back-end sem mudança; `core/` intocado (Artigos VI e XII)
- [x] Plano de testes: unitários com Vitest e Playwright em computador e em largura de celular. Sem teste de API, porque não há rota nova; a conferência da sessão é testada de ponta a ponta na HU-013 (Artigo XI)
- [x] Regras financeiras: nenhum dado financeiro na página (Artigo VIII, acesso exige login)
- [x] Identidade visual do Artigo III e redação do Artigo IV, conferidas por teste de tela
- [x] Página de apresentação no escopo do Artigo II e aplicação de página única com apresentação, login e sistema do Artigo VII
- [x] Artefatos alinhados: HU, protótipo e constituição dizem o mesmo; as divergências do protótipo estão registradas abaixo e não o alteram (Artigo IX)
- [x] Impacto de versão avaliado: proposta de MINOR, tela nova. A decisão é do responsável (Artigo X)

Observação sobre a base: o ramo parte da `dev`, com as specs 001 a 011. Esta história não cria migration. A implementação vem depois da HU-001 (tela do dia) e entra no primeiro pedido de merge da HU-013, que entrega a conferência da sessão e a tela de login.

Observação sobre os nomes da spec 013: esta usa `sessaoService.confirmar()` em `src/services/sessaoService.js`, a rota `GET /api/v1/sessao`, a `LoginPage` em `src/pages/LoginPage.jsx`, com a propriedade `aoVoltar`, e o passo de preparação dos testes de tela `tests/e2e/apoio/sessao.setup.js`. O estado de tela do `App` é o `tela` da spec 013, com `confirmando`, `inicio`, `login` e `sistema` (modelo de dados). A spec 013 cria o estado e é dona das transições de login aceito, `Sair` e sessão expirada (T029 e T041 dela; a rota é a T028, o serviço a T012 e a `LoginPage` a T030); esta é dona da tela de espera no estado `confirmando`, do prazo de 10 segundos, da decisão da primeira tela, da página inicial com os três acessos e do `aoVoltar` (T013).

Observação sobre o protótipo: `Inicio.jsx` e as regras `ini-` de `estilos.css` são a referência dos textos, das cores e da reorganização por largura; `App.jsx` do protótipo mostra a escolha entre `inicio`, `login` e `sistema`. Divergências, registradas e sem alteração do protótipo validado: (1) o protótipo não tem margem de rolagem nas seções, e o título da seção pode ficar atrás do topo fixo; a produção acrescenta `scroll-margin-top` (FR-007); (2) o protótipo confere a sessão no navegador, sem espera; a produção confere no servidor e tem a tela de espera (FR-002). Os testes do protótipo em `prototipo/tests/e2e/inicio-e-login.spec.js` (bloco `Página inicial`) e `redacao.spec.js` (`página inicial e login`) continuam valendo para ele.

Observação sobre as specs vizinhas: esta história não muda comportamento das specs 001 a 011. Os testes de tela delas abrem o sistema em `/`: depois desta entrega, com sessão ativa, passam pela tela de espera antes das vendas do dia, e a espera automática do Playwright cobre isso. O mesmo pedido de merge da HU-013 dá sessão a esses testes (T013 e T042 a T053 da spec 013). A T019 roda a suíte completa para confirmar. A T018 confere os testes que a T004 da spec 001 trouxe do protótipo para o app e retira deles os casos da página inicial, que passam a ser os desta spec, sem duplicar.

Observação sobre a entrega: a Preparação, a História 1, a História 2 e todos os testes entram no primeiro pedido de merge da HU-013, porque as duas histórias dependem uma da outra na tela de entrada. Ele executa os cenários 1 a 8 do guia rápido.

## Estrutura do Projeto

### Documentação desta funcionalidade

```text
specs/012-pagina-inicial/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── tela-pagina-inicial.md
├── checklists/
│   └── requirements.md
├── spec.md
└── tasks.md
```

### Código-fonte de destino

```text
bendito-delivary-app/
├── index.html (alterado: título e fontes)
├── public/
│   └── logo.jpeg
├── src/
│   ├── constants/
│   │   └── paginaInicial.js
│   ├── components/
│   │   ├── IconesPaginaInicial.jsx
│   │   └── TelaEspera.jsx
│   ├── pages/
│   │   └── PaginaInicialPage.jsx
│   ├── styles/
│   │   └── paginaInicial.css
│   ├── utils/
│   │   └── telaDeEntrada.js
│   └── App.jsx (alterado: tela de entrada)
└── tests/
    ├── unit/
    │   ├── telaDeEntrada.test.js
    │   ├── TelaEspera.test.jsx
    │   ├── PaginaInicialPage.test.jsx
    │   └── App.entrada.test.jsx
    └── e2e/
        ├── pagina-inicial-desktop.spec.js
        ├── pagina-inicial-mobile.spec.js
        ├── entrada-desktop.spec.js
        └── entrada-mobile.spec.js
```

**Decisão de estrutura**: a página é uma `page` do app, ao lado da `DiaPage` (HU-001) e da `LoginPage` (HU-013). A decisão da tela de entrada fica numa função pura em `utils/`, testável sem tela, e o `App` só guarda o estado e liga as telas.

**Ordem no `App`**: estado inicial `confirmando`; ao montar, chamar `conferirSessaoComPrazo(sessaoService.confirmar)` uma única vez; com o resultado, `decidirTelaDeEntrada`, salvo se o estado já não for `confirmando`; renderizar `TelaEspera`, `PaginaInicialPage` com `aoEntrar` e `abrirNaAncora` (verdadeiro só quando veio da primeira decisão), `LoginPage` com `aoVoltar` ou o sistema.

## Fronteiras com outras histórias

| História | O que entrega | O que fica de fora desta |
|---|---|---|
| HU-012 (esta) | Página inicial, tela de espera, decisão da tela de entrada, ida ao login | Login, sessão, `Sair` |
| HU-001 | Tela das vendas do dia | A decisão de mostrá-la |
| HU-013 | `sessaoService.confirmar()`, tela de login com `Voltar para o início`, validade de 8 horas, bloqueio, `Sair` e volta à página inicial | A página inicial |
| HU-014 a HU-023 | Pedidos, cardápio e comanda | Nada aparece na página inicial: cardápio e preços estão fora do escopo |

## Rastreamento de Complexidade

Sem violações que precisem de justificativa.
