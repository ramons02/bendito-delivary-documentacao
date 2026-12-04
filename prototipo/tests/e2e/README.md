# Testes de tela com Playwright

Cobrem os fluxos do protótipo em dois projetos: `computador` (1280 por 800) e `celular` (largura 390). Cada teste roda nos dois.

## Como rodar

```bash
cd prototipo
npm install
npx playwright install chromium
npm run test:e2e
```

O Playwright sobe sozinho o servidor do protótipo (`npm run dev`) na porta 5199. Para rodar só um projeto, use `npm run test:e2e:computador` ou `npm run test:e2e:celular`.

## Credencial de demonstração

O login do protótipo usa uma credencial de demonstração fixa, em `prototipo/src/credencialDemonstracao.js` (usuário `admin`). Ela não é segredo: o protótipo valida o login no navegador e não guarda dados reais (Artigo VII). Não é preciso cadastrar nada no GitHub nem na Vercel. Se quiser outro valor localmente, defina `VITE_PROTOTIPO_SENHA` e, se quiser, `VITE_PROTOTIPO_USUARIO` (modelo em `prototipo/.env.example`); o protótipo e os testes leem as mesmas variáveis. Decidido (confirmado pelo responsável em 02/12/2026).

## Esteira

O fluxo `.github/workflows/testes-prototipo.yml` roda a suíte a cada pedido de merge e a cada envio para `main` que altere o protótipo. Ele instala as dependências, gera a versão de produção e roda todos os testes nas duas larguras, inclusive os de login com a credencial correta.

## Publicação

O protótipo é publicado na Vercel (projeto `bendito-fogao-caixa`) pela linha de comando da Vercel, a partir de `prototipo/`, sem ligação com o git; o build é feito na Vercel com `npm run build`. Não há variável a cadastrar: o build usa a credencial de demonstração.

## Como os testes funcionam

* Os dados são semeados no `localStorage` antes de a página carregar, pelas mesmas chaves que o protótipo usa (`bendito-fogao-caixa` para os dados, `bendito-fogao-sessao` para a sessão, `bf_contas` para as contas do administrador e `bf_marca` para a identidade da marca). Por isso quase todos os testes entram direto no sistema, sem passar pelo login, e partem de um estado conhecido. Veja `apoio.js`.
* O bloqueio do login depois de 5 tentativas erradas é verificado com o relógio do Playwright, sem esperar os 30 segundos de verdade.
* A impressão é verificada por um espião no `window.print`, que registra o modo pedido, e pela emulação da mídia de impressão. O diálogo do navegador não é aberto.
* As exportações em CSV são baixadas e o conteúdo do arquivo é conferido.
* `redacao.spec.js` percorre as telas conferindo o Artigo IV: sem emoji, sem travessão, sem hífen solto e sem código de história de usuário.

## Arquivos

* `inicio-e-login.spec.js`: página inicial, login, bloqueio e sessão.
* `caixa-do-dia.spec.js`: dia sem abertura de caixa, venda, troco, saída, sangria, painel e estorno.
* `fechamento-e-historico.spec.js`: fechamento com conferência cega, novo dia, histórico, detalhe, CSV e impressão.
* `cardapio.spec.js`: itens do cardápio e texto do cardápio para enviar.
* `pedidos.spec.js`: pedido, número sequencial, cancelamento, preço gravado, cupom, comanda, telefone e WhatsApp.
* `configuracao.spec.js`: tela Configuração, com Minha conta, Contas e Identidade da marca, e a identidade aplicada na página inicial, no login, no topo e no cupom.
* `redacao.spec.js`: regras de redação nas telas.
