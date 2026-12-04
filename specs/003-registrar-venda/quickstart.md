# Guia de Validação Rápida: Registrar venda

Guia para provar, de ponta a ponta, que a venda é registrada, validada e protegida contra dia encerrado. Os detalhes de campos estão em [data-model.md](./data-model.md) e o contrato está em [contracts/api-registrar-venda.md](./contracts/api-registrar-venda.md).

## Pré-requisitos

- Back-end do repositório `bendito-delivary-api` compilado e com PostgreSQL disponível, com as migrations até a V4 aplicadas, ou até a V5 se a HU-004 já foi entregue.
- Front-end do repositório `bendito-delivary-app` instalado.
- Sessão de administrador válida para as chamadas de API. A proteção das rotas depende da HU-013 (login do administrador).
- Um dia em andamento, criado pela HU-001, e o `diaId` dele, um número como `17`.
- A data e a hora usam o fuso do restaurante configurado no servidor, e não o relógio do dispositivo do operador.
- Para o ponta a ponta de API, PostgreSQL real via Testcontainers ou uma instância local.

## Cenário 1: registrar uma venda completa

1. Chame `POST /api/v1/dias/{diaId}/lancamentos` com `tipo` `VENDA`, `valor` `32.50`, `canal` `WHATSAPP_BALCAO`, `formaPagamento` `DINHEIRO` e `descricao` `Marmita grande`. Depois da HU-004, envie também `valorRecebido` `50.00`, porque dinheiro passa a exigi-lo (ajuste da T044 da HU-004).
2. Confira que a resposta é `201` e traz `id` e `diaId` como números, `valor` igual a `32.50`, `origem` igual a `MANUAL` e `registradoEm` com o horário do servidor. Depois da HU-005, a resposta também traz `categoria` e `origemRecurso` nulos (ajuste da T025 da HU-005).
3. Confira que a venda está gravada no dia e que o horário não veio da requisição.
4. Abra a tela do dia e confirme que a venda aparece no topo da listagem e que os totais mudaram.

Resultado esperado: a venda fica no dia em andamento, com horário automático.

## Cenário 2: venda sem descrição

1. Repita o cenário 1 sem o campo `descricao`, e depois com `descricao` só com espaços.
2. Confira que as duas respostas são `201` e que `descricao` vem nulo.

Resultado esperado: a descrição é opcional, e texto só com espaços vale como ausente.

## Cenário 3: dinheiro e formas digitais

Depois da HU-004, a venda em dinheiro deste cenário leva `valorRecebido` não menor que o valor, e as formas digitais não o levam (ajuste da T044 da HU-004).

1. Registre uma venda com cada uma das seis formas de pagamento.
2. Confira que cada venda guarda o código da forma de pagamento informado.
3. Confira, com os totais do painel (HU-006), que a venda em dinheiro entra no dinheiro em gaveta e que as outras cinco entram nos recebimentos digitais.

Resultado esperado: dinheiro e as demais formas são grupos disjuntos que cobrem todas as vendas.

## Cenário 4: campos faltando ou inválidos

1. Envie sem `canal`. Confira `400` com a mensagem `[canal] Escolha o canal de venda.`
2. Envie sem `formaPagamento`. Confira `400` com `[formaPagamento] Escolha a forma de pagamento.`
3. Envie `valor` igual a `0`, a `-5.00` e a `abc`. Confira `400` com o campo `valor` e a mensagem de cada caso.
4. Envie `valor` igual a `10.555`, a `99999.99` e a `100000.00`. Confira recusa por casas decimais, aceite e recusa pelo teto.
   Envie também `1e3` e `+5` e confira recusa por formato inválido.
5. Envie `descricao` com 80 e com 81 caracteres. Confira aceite e recusa.
6. Envie `canal` e `formaPagamento` com valores fora da lista. Confira `400` com o campo indicado.
7. Confira que nenhuma venda foi gravada nas tentativas recusadas.

Resultado esperado: cada recusa informa o campo, e nada é gravado.

## Cenário 5: a tela mostra todos os campos que faltam

1. Na tela, deixe valor, canal e forma de pagamento em branco e confirme.
2. Confira que a tela mostra de uma vez a mensagem dos três campos e não chama a API.
3. Preencha só o valor e confirme. Confira que a tela mostra canal e forma de pagamento como faltando.

Resultado esperado: a tela valida tudo antes de enviar.

## Cenário 6: formulário limpo e próxima venda

1. Registre uma venda pela tela.
2. Confira que o formulário voltou limpo e que o foco está pronto para a próxima venda, sem recarregar a página.
3. Registre uma segunda venda em seguida.

Resultado esperado: duas vendas registradas sem recarregar a tela.

## Cenário 7: toque duplo na confirmação

1. Na tela, toque duas vezes rápido em confirmar com um formulário válido.
2. Confira que só uma venda foi gravada e que o botão ficou desabilitado durante o envio.

Resultado esperado: o segundo toque é ignorado.

## Cenário 8: recusa mantém o que foi digitado

1. Provoque uma recusa, por exemplo com `descricao` acima do limite.
2. Confira que a tela mostra a mensagem junto do campo e que o que foi digitado continua preenchido.

Resultado esperado: o operador corrige sem redigitar.

## Cenário 9: aba aberta antes do fechamento

1. Abra a tela em duas abas e encerre o caixa em uma delas.
2. Na outra aba, preencha uma venda e confirme.
3. Confira a recusa com a mensagem fixa de dia encerrado, que nenhuma venda foi gravada no dia novo e que a aba passou a mostrar o dia em andamento atual.
4. Confira que o que foi digitado continua no formulário e que confirmar de novo grava a venda no dia novo.

Resultado esperado: a venda nunca cai no dia errado sem o operador confirmar de novo.

## Cenário 10: dia que não existe

1. Chame a rota com um `diaId` numérico inexistente, como `999999`, e com um `diaId` em formato inválido, como `abc`.
2. Confira `404` com a mensagem `Dia não encontrado.` nos dois casos.

Resultado esperado: nenhum erro interno para um dia inexistente.

## Cenário 11: venda e fechamento ao mesmo tempo

1. Dispare o registro de uma venda e o encerramento do dia ao mesmo tempo.
2. Confira que a venda entrou antes do fechamento e conta nos valores do dia encerrado, ou que foi recusada por dia encerrado.
3. Confira que nenhuma venda ficou gravada em dia encerrado depois do fechamento.

Resultado esperado: os valores do fechamento nunca mudam por causa de uma venda tardia.

## Cenário 12: dia iniciado em data anterior

1. Parta de um dia iniciado em data anterior à de hoje, com o aviso da HU-001 visível.
2. Registre uma venda.
3. Confira que a venda é aceita.

Resultado esperado: o aviso não bloqueia o registro.

## Comandos de referência

Os comandos exatos de execução são os dos repositórios de código, conforme o Artigo XI da constituição:

- Testes unitários do back-end: JUnit 5 com Mockito.
- Ponta a ponta de API: Testcontainers com PostgreSQL real.
- Front-end: Vitest para funções e componentes.
- Tela: Playwright em computador e em largura de celular, para cada fluxo afetado.

Este guia não substitui a suíte do repositório. A suíte é a prova exigida pelo Artigo XI.

## Resultado da execução

Executado em 02/12/2026 sobre a `main` com as HU-001 a HU-007, com a API e o app rodando localmente sobre um PostgreSQL novo, com as migrations até a V8. A tela foi conferida no navegador em largura de computador (1280) e de celular (390).

- Cenários de API (1, 2, 3, 4, 10, 11 e 12): 25 verificações, todas aprovadas. No cenário 11, o encerramento entrou antes e a venda foi recusada como dia encerrado, sem nenhuma venda gravada depois do fechamento, um dos dois desfechos aceitos. No cenário 12, o dia foi levado a uma data anterior direto no banco, e a venda foi aceita com `iniciadoEmDataAnterior` verdadeiro.
- Cenários de tela (1, 3, 5, 6, 7, 8 e 9): 9 verificações em cada largura, todas aprovadas. No cenário 8, a tela limita a descrição a 80 caracteres no próprio campo, então a recusa do servidor foi provocada pela interceptação da resposta; a recusa real com 81 caracteres foi conferida pela API no cenário 4.
- Sessão de administrador: não executado, depende da HU-013.
- Achado fora do guia: um corpo de requisição malformado, como JSON quebrado, texto que não é JSON ou um campo com tipo errado (por exemplo `diaId` com texto ou `valor` como objeto), recebe `500` com `Erro interno. Tente novamente em instantes.` em vez de uma recusa `400`. O `diaId` inválido no caminho, que é o que o cenário 10 pede, responde `404` com `Dia não encontrado.` como esperado. O achado foi levado ao responsável e não muda este guia. Corrigido em 04/12/2026 (API PR #52): o corpo ilegível nas rotas comuns recebe `400` com `Não foi possível ler os dados enviados.`, sem gravar nada, e o log registra uma linha de aviso sem a pilha nem o conteúdo do corpo.
