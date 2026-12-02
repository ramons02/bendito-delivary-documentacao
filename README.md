# Bendito Fogão

Sistema de controle de caixa para a marmitaria delivery Bendito Fogão. Acompanha as vendas do dia, os pedidos, as saídas e o fechamento do caixa, sem a complexidade de um ERP.

Este repositório reúne a documentação do projeto e o protótipo navegável do front-end. O back-end está em implementação no repositório `bendito-delivary-api`.

## O que o sistema faz

* Vendas do dia sem abertura de caixa. O dia está sempre em andamento e termina no fechamento, com conferência cega do valor contado e cálculo de sobra ou falta.
* Registro de vendas por canal e forma de pagamento, com calculadora de troco.
* Cardápio de itens e emissão de pedidos com o nome do cliente, cupom e comanda da cozinha para impressão.
* WhatsApp sem custo: mensagens prontas por etapa do pedido, abertas por link, e texto da comanda e do cardápio para copiar. Não usa API paga nem envio automático.
* Saídas do caixa, como motoboy, insumos e sangria, com a origem do recurso. A sangria não entra no resultado.
* Painel do dia com entradas, despesas, sangrias e resultado, e relação dos itens vendidos.
* Histórico de dias encerrados, totais por período, consulta detalhada e exportação em CSV ou impressão.
* Página de apresentação e login com perfil único de administrador.

## Estrutura do repositório

```text
.
├── .opencode/
│   └── commands/                comandos do SpecKit para o opencode
├── .specify/
│   ├── memory/constitution.md   constituição do projeto, em vigor
│   ├── templates/               modelos do SpecKit
│   ├── scripts/bash/            scripts que os comandos executam
│   └── integrations/            registro da integração do SpecKit instalada
├── docs/
│   ├── HUs/                     histórias de usuário, um arquivo por história
│   └── RASTREABILIDADE.md       liga cada história ao protótipo e ao estado de validação
├── prototipo/                   protótipo navegável em React com Vite
├── CONSTITUICAO.md              aponta para a constituição em .specify
└── escopo do projeto            escopo original do cliente
```

## Documentos principais

* **Constituição** em `.specify/memory/constitution.md`: propósito, escopo, identidade visual, regras de redação, tecnologia, regras de negócio financeiras, versionamento, testes e arquitetura. Onde houver divergência com o escopo original, vale a constituição.
* **Histórias de usuário** em `docs/HUs/`: cada uma tem contexto, regras de negócio e critérios de aceite em Dado, Quando, Então.
* **Rastreabilidade** em `docs/RASTREABILIDADE.md`: tela e componentes de cada história e o estado de validação.

## Comandos do SpecKit

Os comandos ficam em `.opencode/commands/` e são lidos pelo opencode. O fluxo é o do próprio SpecKit: `/speckit.constitution` para a constituição, e por funcionalidade `/speckit.specify`, `/speckit.clarify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.analyze`, `/speckit.checklist`, `/speckit.implement`, `/speckit.converge` e `/speckit.taskstoissues`.

Os arquivos gerados pelo SpecKit foram traduzidos e ajustados às regras de redação do Artigo IV. Como isso altera arquivos administrados pela integração, uma atualização futura passa a exigir `specify integration upgrade opencode --force`.

## Tecnologia

| Camada | Escolha |
|---|---|
| Back-end | Java 25 com Spring Boot 4.1, arquitetura `core/` mais `business/` |
| Front-end | React |
| Banco de dados | PostgreSQL |

O protótipo usa React 19 com Vite 6 e guarda os dados no `localStorage` do navegador. Isso vale só enquanto não existe o back-end, que o substituirá por uma API com PostgreSQL.

## Rodando o protótipo

Requer Node.js 20 ou superior.

```bash
cd prototipo
npm install
npm run dev
```

O endereço aparece no terminal. Para gerar a versão de produção, use `npm run build`, e para conferi-la, `npm run preview`.

Para rodar os testes de tela, instale o navegador uma vez com `npx playwright install chromium`, e use `npm run test:e2e`. Os detalhes estão em `prototipo/tests/e2e/README.md`.

O acesso ao sistema pede login. O usuário é `admin` e a senha de demonstração está em `prototipo/src/credencialDemonstracao.js`. Ela não é segredo: no protótipo o login é validado no navegador e não protege dados reais. A autenticação de verdade é feita no back-end, como prevê o Artigo VII. Decidido (confirmado pelo responsável em 02/12/2026).

## Fluxo de trabalho

* `main` é a produção e `dev` é a homologação.
* Todo trabalho nasce em um ramo próprio a partir de `dev` e chega por pull request. O merge é feito somente pelo responsável do projeto.
* Commits curtos, em português, sem emoji e sem travessão.
* Versões no padrão semântico `vMAJOR.MINOR.PATCH`, com tag sobre `main` e entrada no `CHANGELOG.md`.
* Toda implementação ou correção traz testes unitários, de regressão, ponta a ponta da API e de tela com Playwright, como define o Artigo XI da constituição.

## Estado atual

* Histórias de usuário: 23, todas em validação.
* Protótipo: navegável e responsivo para computador, tablet e celular.
* Testes automáticos: testes de tela com Playwright em `prototipo/tests/e2e/`, em computador e em largura de celular, cobrindo os fluxos das histórias. A disposição transitória do Artigo XI está cumprida. A esteira do GitHub Actions roda a suíte inteira a cada pedido de merge, sem segredo cadastrado.
* Back-end: em implementação em `bendito-delivary-api`, história por história, com o andamento de cada uma em `docs/RASTREABILIDADE.md`.
* Autenticação: decidida na emenda 1.3.0 da constituição (Artigo VI) e detalhada na spec 013. Ainda não implementada.
* Hospedagem: ainda não decidida.
