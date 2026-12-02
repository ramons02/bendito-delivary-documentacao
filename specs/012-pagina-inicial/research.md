# Pesquisa e Decisões: Página inicial

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico. As tomadas no modo automático foram confirmadas pelo responsável em 02/12/2026 e estão também nas Clarifications da spec.

## Como o sistema sabe se há sessão

- **Decisão**: ao ser aberto, o `App` chama `sessaoService.confirmar()` da HU-013 e decide a tela pela resposta, pela função pura `decidirTelaDeEntrada`.
- **Justificativa**: na produção a sessão é do servidor (Artigo VII: "na aplicação final, a autenticação é feita no back-end"). A tela não guarda credencial nem decide sozinha.
- **Alternativas consideradas**: ler um marcador no armazenamento do navegador, como o protótipo, que não vale na produção. Tentar ler o dia e tratar o `401`, que pediria um dado do caixa antes de saber se há sessão, contra o FR-015.

## O que aparece durante a conferência

- **Decisão**: tela de espera com a logo e `Carregando` (`role="status"`). Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: quem tem sessão nunca vê a página inicial (critério da HU), e quem não tem não vê dado do caixa.
- **Alternativas consideradas**: mostrar a página inicial e trocar depois, que faz a página piscar para quem tem sessão.

## Falha e prazo da conferência

- **Decisão**: rejeição, resposta inesperada ou mais de 10 segundos levam à página inicial, sem mensagem; resposta tardia é ignorada. O prazo fica em `PRAZO_CONFERENCIA_SESSAO_MS = 10000`, em `src/constants/paginaInicial.js`, e é aplicado por `conferirSessaoComPrazo` em `src/utils/telaDeEntrada.js`. Decidido (confirmado pelo responsável em 02/12/2026).
- **Justificativa**: a página inicial não tem dado financeiro, e o login da HU-013 trata a falha do servidor. A pessoa nunca fica parada numa tela sem saída.
- **Alternativas consideradas**: tela de erro com `Tentar de novo`; esperar sem limite.

## Navegação entre as telas de entrada

- **Decisão**: troca de tela por estado no `App`, sem roteador e sem endereço próprio por tela, como o protótipo e como as specs 001 e 002 fazem com as abas. Os links de seção usam âncoras da própria página (`#recursos`, `#canais`, `#inicio`).
- **Justificativa**: o Artigo VII descreve uma aplicação de página única com apresentação, login e sistema; nenhuma spec anterior introduz roteador. A HU-013 também não dá endereço próprio ao login: página inicial, login e sistema são estados da mesma página.
- **Alternativas consideradas**: biblioteca de rotas com `/` e `/login`, que é dependência nova e decisão da HU-013.

## Textos fixos e ícones

- **Decisão**: os textos ficam em `src/constants/paginaInicial.js` e os ícones de traço do protótipo em `src/components/IconesPaginaInicial.jsx`, sem biblioteca de ícones.
- **Justificativa**: o contrato fixa os textos, e os testes os conferem pela mesma constante; os ícones do protótipo são desenhos próprios, sem marca de terceiros (Artigo III).
- **Alternativas consideradas**: biblioteca de ícones, dependência nova sem ganho.

## Estilo, fontes e logo

- **Decisão**: folha `src/styles/paginaInicial.css` com as regras `ini-` do protótipo, acrescida da margem de rolagem das seções (`scroll-margin-top` igual à altura do topo). Fontes `Nunito` e `Pacifico`, com reserva do sistema. Logo em `public/logo.jpeg`, copiada de `prototipo/public/logo.jpeg`.
- **Justificativa**: o protótipo validado é a referência visual (Artigo III); a margem resolve a divergência do título escondido atrás do topo fixo (FR-007).
- **Alternativas consideradas**: redesenhar a página, que sairia do protótipo validado.

## Testes

- **Decisão**: Vitest para `decidirTelaDeEntrada`, `conferirSessaoComPrazo`, a página e o `App`; Playwright em computador e em largura de celular, com a conferência da sessão interceptada (ativa, inativa, erro, demora), sem depender da senha do administrador.
- **Justificativa**: Artigo XI. A interceptação torna os casos de falha e de demora reproduzíveis.
- **Alternativas consideradas**: Playwright só com o servidor real, que não reproduz a demora.
