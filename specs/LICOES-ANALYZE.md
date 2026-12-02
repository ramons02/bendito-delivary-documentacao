# Lições das rodadas do analyze

Lista dos tipos de achado que as rodadas do `analyze` já encontraram. A skill `/hu-proxima` lê este arquivo antes de escrever a próxima HU, para o rascunho já nascer sem esses problemas. Cada linha é um tipo de achado, não um caso.

## Consistência entre artefatos

- Mensagem fixa, nome de campo, código de enumeração ou ordem de verificação escrito de um jeito em um artefato e de outro em outro.
- Total citado no texto ("onze mensagens", "55 tarefas") que não bate com a contagem real.
- Arquivo de teste listado no plano sem tarefa, ou tarefa que cria teste que o plano não lista.
- Todo FR, SC, critério da HU e caso de borda precisa de tarefa e de cenário de quickstart.
- Numeração de tarefas com buraco, tarefa dependendo de outra que vem depois ou que não existe, tarefas `[P]` no mesmo arquivo.

## Entrega incremental e Artigo XI

- Teste entregue depois do código que ele cobre. Os testes viajam no mesmo pedido de merge do código.
- História que só funciona quando outra é entregue junto: diga quais histórias entram juntas e quais cenários cada pedido executa.
- Tarefa de tela que exige comportamento (reabilitar botão, tratar 400) que só nasce em tarefa posterior.

## Specs vizinhas

- Testes, fixtures e cenários das specs anteriores que a nova HU quebra (por exemplo Dinheiro sem valor recebido, `SAIDA` usado como tipo inválido). Liste todos e crie tarefa para ajustá-los.
- Passagens das specs vizinhas que o texto novo contradiz: tabela de erros, ordem de verificação, "campos desconhecidos são ignorados", exemplos de corpo e de resposta.
- Regra repetida em várias specs (como aparar espaços das pontas de valor, valor recebido e descrição) precisa constar em todas as tarefas que montam o modelo e nos testes correspondentes.

## Lacunas para quem implementa

- Transação aberta em método chamado por outro da mesma classe não vale (chamada interna não passa pelo proxy): abra a transação no ponto de entrada.
- DTO de entrada com enum faz o código inválido virar erro de leitura (500) em vez da mensagem fixa: leia como texto e converta depois da validação.
- Dizer quem normaliza (aparar, vazio como ausente) e em que ordem, antes ou depois da validação.
- 400 de campo que o formulário não tem (como `tipo`) precisa de comportamento definido na tela.
- Foco, botão desabilitado e reabilitado, falha de rede e recarga do dia ditos igual em spec, contrato, plano e tarefas.

## Constituição e protótipo

- Citar o artigo certo (categorias de saída estão no Artigo VIII, não no II).
- Protótipo que diverge da spec: registrar a divergência no plano e alinhar com teste Playwright (Art. IX e XI), ou dizer por que não muda.
- Regra geral de negócio nova entra por emenda da constituição, em pedido de merge à parte.

## Aprendido na HU-006

- "A rota não existe" não é testável com o `GlobalExceptionHandler` real: o tratador de `Exception` devolve 500 para método não suportado. Diga "recusada com resposta de erro (nunca 2xx), sem executar nada" e teste que nada mudou.
- Consulta de leitura que precisa do mesmo instante: leia o estado e as somas na mesma transação somente de leitura (`REPEATABLE_READ`), aberta no ponto de entrada do serviço, e use leitura sem `FOR UPDATE`.
- Id de rota recebido como texto: defina o formato aceito (só dígitos ASCII, dentro do alcance de `Long`, zeros à esquerda) e teste `+17`, `-1`, espaços, dígitos de outro alfabeto e número gigante.
- Tela que passa a chamar um serviço novo quebra os testes de tela das HUs anteriores (simulado no Vitest, interceptação ou API real no Playwright): liste-os.
- Tela que mostra dados do servidor: defina o que acontece na troca de dia, no primeiro carregamento com falha, no carregamento em andamento, com respostas fora de ordem e ao voltar para a aba depois de pedidos, e os papéis de acessibilidade (`status`, `alert`).
- Tarefa que só roda quando outra HU entregar (coluna do estorno): dê dono único, marque `[condicionado HU-00X]` em todas as tarefas afetadas e diga em que pedido de merge cada uma entra.
- Texto de moeda do `Intl.NumberFormat` traz espaço não separável: o teste normaliza.

## Aprendido na HU-007

- Leitura do dia exibido depois que outra aba o encerrou responde `200` com `estado` `ENCERRADO`, não `404`: diga o que a tela faz com essa resposta (esconder ações, quando trocar de dia).
- Estado de tela exclusivo (uma confirmação aberta por vez): diga o que acontece ao abrir outra.
- Comportamento definido só no contrato e nas tarefas (como a falha da recarga do dia atual) também precisa estar no FR da spec.
- Antes de mandar ajustar uma spec vizinha, confira se o texto dela fica de fato errado: guia rápido que não lista todos os campos da resposta não muda quando o DTO ganha campos.
- Tarefas `[condicionado HU-00X]` de várias specs: a HU dona as executa por referência, numa tarefa própria por spec de origem, e as specs de origem passam a citar o número dessas tarefas.
