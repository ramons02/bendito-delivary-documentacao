# Testes de tela com Playwright

Cobrem os fluxos do protótipo em dois projetos: `computador` (1280 por 800) e `celular` (largura 390). Cada teste roda nos dois.

## Como rodar

```bash
cd prototipo
npm install
npx playwright install chromium
export VITE_PROTOTIPO_SENHA='exemplo-ficticio-troque-aqui'
npm run test:e2e
```

O Playwright sobe sozinho o servidor do protótipo (`npm run dev`) na porta 5199. Para rodar só um projeto, use `npm run test:e2e:computador` ou `npm run test:e2e:celular`.

## Variável de ambiente

* `VITE_PROTOTIPO_SENHA`: senha de demonstração do administrador. O protótipo e os testes leem a mesma variável: o protótipo a recebe pelo Vite, e o Playwright a repassa ao servidor que ele sobe. Pode vir do terminal ou de `prototipo/.env.local` (modelo em `prototipo/.env.example`, fora do git). Sem ela, o login do protótipo recusa toda tentativa com `Usuário ou senha incorretos.`, e os testes que fazem o login com a credencial correta ficam ignorados (2 testes em cada projeto, 4 no total). O valor nunca é escrito nos arquivos do repositório. A senha é de demonstração e vale só para o protótipo, que a valida no navegador; por ser `VITE_`, ela entra no código gerado e fica visível a quem abrir o protótipo publicado, então não pode ser a senha de nenhum outro sistema.
* `VITE_PROTOTIPO_USUARIO` (opcional): usuário do administrador. Sem ela, vale `admin`.

## Esteira

O fluxo `.github/workflows/testes-prototipo.yml` roda a suíte a cada pedido de merge e a cada envio para `main` que altere o protótipo. Ele instala as dependências, gera a versão de produção e roda os testes nas duas larguras. Para os testes de login com a credencial correta rodarem na esteira, o responsável cadastra o segredo `PROTOTIPO_SENHA` em Configurações, Segredos e variáveis, Actions, do repositório; o fluxo o entrega ao protótipo e aos testes como `VITE_PROTOTIPO_SENHA`. Sem o segredo, esses testes ficam ignorados e o restante roda.

## Publicação

O protótipo é publicado na Vercel (projeto `bendito-fogao-caixa`) pela linha de comando da Vercel, a partir de `prototipo/`, sem ligação com o git; o build é feito na Vercel com `npm run build`, então a senha vem da variável de ambiente `VITE_PROTOTIPO_SENHA` cadastrada no projeto da Vercel (ambientes Production e Preview). Depois de cadastrar ou trocar a variável, é preciso publicar de novo, porque o valor entra no código no momento do build. Sem a variável, o protótipo publicado recusa todo login.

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
