# Testes de tela com Playwright

Cobrem os fluxos do protótipo em dois projetos: `computador` (1280 por 800) e `celular` (largura 390). Cada teste roda nos dois.

## Como rodar

```bash
cd prototipo
npm install
npx playwright install chromium
export PROTOTIPO_SENHA='senha do administrador'
npm run test:e2e
```

O Playwright sobe sozinho o servidor do protótipo (`npm run dev`) na porta 5199. Para rodar só um projeto, use `npm run test:e2e:computador` ou `npm run test:e2e:celular`.

## Variável de ambiente

* `PROTOTIPO_SENHA`: senha do administrador do protótipo. Só os testes que fazem o login com a credencial correta usam essa variável, e ficam ignorados quando ela não existe. O valor nunca é escrito nos arquivos do repositório. A senha de demonstração fica com o responsável do projeto.

## Como os testes funcionam

* Os dados são semeados no `localStorage` antes de a página carregar, pelas mesmas chaves que o protótipo usa (`bendito-fogao-caixa` para os dados e `bendito-fogao-sessao` para a sessão). Por isso quase todos os testes entram direto no sistema, sem passar pelo login, e partem de um estado conhecido. Veja `apoio.js`.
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
* `redacao.spec.js`: regras de redação nas telas.
