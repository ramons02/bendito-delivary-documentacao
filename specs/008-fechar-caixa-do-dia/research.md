# Pesquisa e Decisões: Fechar o caixa do dia com conferência cega

Fase 0 do plano. Cada decisão resolve uma incógnita do contexto técnico.

## Quem calcula o esperado e como a conferência fica cega

- **Decisão**: o servidor calcula o esperado, a diferença e a situação numa rota de leitura, `POST /api/v1/dias/atual/conferir`, que exige o valor contado e não grava nada. A tela só mostra o que recebe.
- **Justificativa**: a regra financeira fica num único lugar, como o resumo da HU-006 já decidiu. Exigir o contado na própria rota torna a conferência cega também para quem chamar a API fora da tela: o esperado nunca sai sem o contado.
- **Alternativas consideradas**: a tela somar o `dinheiroEmGaveta` do resumo ao troco, que duplicaria a regra fora do servidor. Uma leitura `GET` com o contado e o troco na URL, que espalharia valores em registro de acesso e não reaproveitaria o formato de erro de campo das rotas com corpo.

## Gravar os valores da conferência

- **Decisão**: o encerramento grava no dia quatro valores: o troco considerado, o esperado, o contado e a diferença. A situação é derivada do sinal da diferença e não é gravada.
- **Justificativa**: o dia encerrado é imutável, mas guardar o retrato do momento protege o histórico de qualquer mudança futura na fórmula e dá às HUs 009, 010 e 011 os valores prontos. Guardar a situação duplicaria a informação da diferença.
- **Alternativas consideradas**: recalcular tudo a cada leitura do histórico, que perde o troco informado (ele só existe no fechamento). Gravar só o contado e o troco, que obriga o histórico a recalcular o esperado.

## Lançamento entre a conferência e a confirmação

- **Decisão**: a confirmação envia o valor esperado que foi mostrado. O servidor recalcula o esperado depois de travar o dia e, se for diferente, recusa com `422` e a mensagem `Os lançamentos do dia mudaram depois da conferência. Confira o caixa de novo.`. A tela volta à contagem com os valores digitados.
- **Justificativa**: a conferência não grava nada e não trava o dia, então outra aba pode lançar ou estornar no meio. Sem a comparação, o dia seria encerrado com uma diferença que o responsável não viu. A comparação do esperado basta: se o dinheiro em gaveta não mudou, a diferença também não muda. Mudanças que não mexem na gaveta, como uma venda por PIX, não mudam a conferência e não precisam ser recusadas.
- **Alternativas consideradas**: gravar o recalculado sem avisar. Travar o dia durante a conferência, que bloquearia lançamentos enquanto a janela está aberta. Enviar um número de versão do dia, que exigiria uma coluna nova atualizada a cada lançamento.

## Ordem das verificações

- **Decisão**: `diaId` informado, valor contado, troco, valor esperado (só no encerramento), existência do dia, dia em andamento, dia sem movimentações e conferência atualizada (só no encerramento). Dentro de cada valor: formato, casas decimais, não negativo, teto.
- **Justificativa**: segue a HU-003, que verifica os campos antes de tocar no banco, e mantém a ordem da HU-002 para as regras de dia. A conferência atualizada é a última porque depende do dia travado e do cálculo.
- **Alternativas consideradas**: verificar a existência do dia antes dos campos, como o texto original da HU-002 fazia só com o `diaId`, o que exigiria acesso ao banco antes de recusar um corpo inválido.

## Formato e limites dos valores

- **Decisão**: o mesmo formato de texto decimal da HU-003. Zero é aceito nos dois campos, negativo não. Teto de `999999.99` nos dois ("Decidido (confirmado pelo responsável em 01/12/2026)" na spec). Troco ausente, nulo ou em branco vale zero.
- **Justificativa**: o protótipo aceita contado zero e troco em branco. O teto da venda, `99999.99`, poderia impedir o fechamento de um dia com muito dinheiro na gaveta, e as colunas `NUMERIC(14,2)` comportam o teto e as somas.
- **Alternativas consideradas**: sem teto, que deixaria a coluna recusar com erro genérico. Teto de `99999.99`, igual à venda.

## Mensagens fixas novas

- **Decisão**: oito mensagens novas no servidor, em `FechamentoMensagens`: sete de campo e uma de regra.
- **Justificativa**: o protótipo já usa `Informe o valor contado na gaveta.` e `Informe um valor válido ou deixe em branco.`, e as de casas decimais seguem o texto da HU-003. A tela reconhece as recusas de dia pelas mensagens da HU-002 e a conferência desatualizada pela mensagem nova.
- **Alternativas consideradas**: códigos de erro no corpo, que exigiriam mudar o `ApiResponse` do `core/`.

## Estado do botão de fechar

- **Decisão**: indisponível enquanto o dia exibido não tiver movimentação, sabido pelo `totalLancamentos` do dia atual, por lançamento registrado com sucesso e pela quantidade de `itens` de cada listagem da HU-007 (`GET /api/v1/dias/{diaId}/lancamentos`), sem pedido novo ao servidor.
- **Justificativa**: a quantidade só cresce no dia (o estorno não remove), então qualquer uma dessas fontes maior que zero é definitiva. A listagem da HU-007 já é pedida ao voltar à aba de vendas, o que cobre a venda feita pela aba de pedidos.
- **Alternativas consideradas**: pedir o dia atual depois de cada ação, que duplicaria pedidos que a HU-006 e a HU-007 já fazem. Deixar o botão sempre disponível e confiar na recusa do servidor, que contraria o critério da HU.

## Acessibilidade da janela

- **Decisão**: janela com `role="dialog"`, `aria-modal` e nome `Fechar o caixa do dia`, como o protótipo; foco no valor contado ao abrir e ao recontar; foco de volta no botão de fechar ao cancelar; avisos de falha em `role="alert"`, sem mover o foco; erros de campo abaixo do campo.
- **Justificativa**: o operador usa teclado e celular no balcão, e o leitor de tela precisa saber da falha sem perder a posição.
- **Alternativas consideradas**: mover o foco para o aviso, que tira o operador do campo que ele vai corrigir.
