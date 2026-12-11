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

## Aprendido na HU-008

- Rota de leitura que antecede uma escrita (conferência antes do encerramento): a escrita reenvia o valor que a tela mostrou e o servidor o recalcula sob a trava; diga a recusa quando divergir, e quais mudanças não a disparam.
- Campo obrigatório novo no corpo de uma rota de spec vizinha quebra todo teste que a chama com o corpo antigo, inclusive os de 404 (viram 400 pela ordem campo antes de dia): liste-os por tarefa de origem e crie um auxiliar de teste único.
- Leitura sem trava não distingue "sem dia em andamento" de "dia já encerrado": diga qual recusa a rota sem trava devolve.
- Tela de ação que depende de "o dia tem movimentação": diga de onde a tela tira esse estado sem pedido novo (contagem do dia atual, sucesso do lançamento, listagem) e o que acontece na troca de dia.
- DTO compartilhado que ganha campos: diga em que respostas eles aparecem, para a listagem de outra spec não mudar sem querer.

## Aprendido na HU-009

- Spec que estende uma rota de outra HU e passa a chamá-la por um serviço novo: diga o que acontece com o método antigo (removido ou delegando) e liste os testes da HU anterior que o cobriam.
- Tela que filtra e mostra dados do servidor: na falha, não manter a lista anterior sob um filtro novo; defina se a lista some ou fica, e por quê.
- Atalho de data na tela ("hoje", "este mês") precisa de uma fonte de data do servidor no contrato; sem ela, a tela cai no relógio do dispositivo.
- Parâmetro de consulta do tipo data recebido como `LocalDate` vira erro de conversão e `500`: receba como texto e valide com mensagem fixa.
- Tarefa condicionada a outra HU deve depender só do que precisa de fato, para não travar a outra HU atrás de um pedido de merge sem relação.

## Aprendido na HU-010

- Componente reaproveitado de outra HU traz o próprio título e textos (`Movimentações do dia`): a spec que o usa não inventa outro rótulo para a mesma seção sem alterar o componente.
- Totais exibidos na tela (linha de total de uma tabela) vêm prontos do servidor; tarefa que reaproveita componente de outra HU precisa dizer se ele aceita o total pronto, para a tela não somar.

## Aprendido na HU-011

- Mesmo texto de data e hora em tela e em arquivo exportado: use o formato da spec que define a tela (`dd/mm/aaaa às hh:mm`), e registre como "A confirmar" se a planilha pedir outro.
- Mensagem de recusa de campo (`FieldValidationException`) sai com o prefixo `[campo]`: escreva nos documentos de negócio também a forma devolvida, não só a constante.
- Exemplo de contrato que inclui bloco condicionado a outra HU: a tarefa de teste do pedido atual precisa dizer que confere o exemplo sem o bloco.
- Garantia de igualdade escrita no contrato ("iguais aos do detalhe") precisa de passo no teste de coerência para cada campo citado, não só para os totais.

## Aprendido no lote paralelo das HU-007 a HU-011

- Specs irmãs escritas em paralelo usam nomes provisórios umas das outras (colunas, DTOs, componentes, leituras): não deixe regra condicional ("se a irmã gravar X, lê; senão, calcula"); mescle em ordem numérica e, antes de cada mescla, alinhe a spec aos nomes das irmãs já mescladas.
- O mesmo filtro ou a mesma recusa definido em duas specs irmãs diverge (parâmetros `de`/`ate` contra `dataInicial`/`dataFinal`, período invertido recusado numa e aceito na outra, mensagem nova para o caso que a irmã já cobre): a spec dona da tela ou da rota original define, e a outra reaproveita a validação e as mensagens dela.
- Texto do mesmo estado em telas vizinhas (dia sem conferência: `Sem conferência` na lista e no detalhe) precisa ser o mesmo em todas as specs que o mostram.
- Tarefas condicionadas que a spec irmã já assumiu: a dona continua sendo a spec de origem; a irmã as executa por referência, sem duplicar, e diz em que pedido de merge entram e qual cenário do guia rápido da origem roda junto.
- Reserva de número de migration no lote: reserve só para a HU que de fato cria migration (aqui V8 para a HU-007 e V9 para a HU-008) e não anote números para as que não criam, senão as specs citam reservas que não existem.

## Aprendido na HU-012

- Regra de rolagem por âncora do endereço numa tela que volta a ser mostrada (volta do login, `Sair`): diga se a âncora vale só na primeira abertura ou toda vez.
- Teste de celular que repete os cenários do computador: confira se o cenário usa elemento que some em tela estreita e diga o passo substituto.
- Tela alcançada só pela ligação no `App` (porta de entrada): ponha os testes de tela dela numa fase depois dessa ligação, no mesmo pedido de merge.

## Aprendido na HU-013

- História transversal que muda todas as rotas (autenticação): ajuste os testes das specs anteriores por base (classe abstrata de teste, cliente HTTP único, estado de sessão do Playwright), com uma tarefa por spec de origem que lista os arquivos e não muda o que cada teste verifica.
- Estado global no servidor (bloqueio de login) interfere em testes paralelos: diga como os testes o isolam (restaurar o estado depois de cada teste, projeto do Playwright em série e por último, limite de erros por método).
- Tarefa que estende um serviço já testado (nova dependência no construtor) ajusta o teste unitário anterior no mesmo pedido de merge.
- Decisão "A confirmar" registrada no research também vai para as Clarifications da spec.
- Igualdade de tempo de resposta (não revelar se o usuário existe) se prova no teste unitário, não em teste de ponta a ponta.
- Tarefa de spec anterior que prevê um caminho que a arquitetura não permite (`core/` dependendo de `business/`): execute por referência no caminho novo e atualize o texto da tarefa de origem.

## Aprendido na HU-014

- HU que parte de módulo que já existe no código: leia o código real da `dev`, registre o que muda numa tabela "hoje / depois" e liste por nome de método cada teste existente que a mudança quebra, com a tarefa que o reescreve.
- `EntidadeNaoEncontradaException` só tem o construtor `(entidade, id)`: mensagem fixa de recurso inexistente exige subclasse no módulo que sobrescreve `getMessage()`, sem mudar o `core/`.
- Controlador que herda do `GenericController` não retira as rotas herdadas (`id` `Long`, `inativos` `boolean`, `toggle-status`): para id em texto ou ações explícitas, deixa de herdar.
- Ação que inverte o estado (`toggle`) erra com tela desatualizada em outra aba: prefira ações explícitas e idempotentes.
- Ação que muda a posição do item na lista: diga onde fica o foco depois dela.
- Tamanho máximo comparado com `VARCHAR(n)`: diga a unidade de contagem (pontos de código).
- O script de consistência lê nomes de arquivo de teste do protótipo: cite os testes do protótipo pelo bloco, não pelo arquivo.

## Aprendido na HU-015

- Aviso de sucesso na tela precisa de regra de quando some, escrita igual em spec, contrato e tarefas.
- Totais comparados entre tela e servidor: comparação por valor decimal, não por texto.
- Rota nova só de escrita cujo caminho outra HU vai usar para leitura: o teste de "método sem rota é recusado" diz qual HU o ajusta.
- Aba nova na navegação quebra os testes que contam ou listam as abas: liste-os na tarefa que cria a aba.

## Aprendido no lote paralelo das HU-012 a HU-015

- Duas histórias que dependem uma da outra na mesma tela (página inicial e login): cada uma escreveu que a outra vem antes. Decida um único pedido de merge para as duas e divida o arquivo comum (`App`) com dono único por estado e por transição.
- Interface usada de spec irmã: alinhe o formato do retorno (`{ ativa }` contra a sessão ou `null`), não só o nome, inclusive nos testes e no guia rápido.
- Rota nova depois de uma história transversal (sessão): a spec da rota acrescenta a linha dela no teste de rotas protegidas e põe o `401` primeiro na ordem das verificações do contrato.
- Arquivo de navegação citado como "da irmã": confira quem o criou de fato (aqui, as specs 001 e 002) e, na posição da aba nova, considere a ordem de implementação (a aba anterior ainda pode não existir).
- Tarefa condicionada executada por referência numa spec com pedidos de merge separados para API e app: diga qual tarefa de origem entra em cada pedido. No `tasks.md`, cite tarefa de outra spec pela descrição, porque o script acusa número que não existe na spec; o número fica no plano.

## Aprendido na HU-016

- Tela que troca um elemento de spec anterior (aviso de sucesso trocado por janela): liste por arquivo os testes da spec anterior, e os executados por referência por ela, que conferem o elemento ou seguem na mesma tela depois dele, e anote nas tarefas de origem.
- Janela que devolve o foco a um botão desabilitado durante o envio: diga a ordem (reabilitar antes de abrir a janela), senão o foco não volta.
- Caso de borda de volume (pedido com muitos itens na impressão) precisa de dado na preparação do guia rápido que o permita executar.
- Nota acrescentada ao fim de uma linha de tarefa existente leva ponto antes, para não emendar no "dependente de T0XX".

## Aprendido na HU-017

- Estado derivado de outra tabela (cancelado igual à venda estornada): não grave marca própria; a ação pelo outro caminho já produz o estado, e a spec vizinha que previa "estender" o método dela é ajustada para dizer que nada muda.
- Ação de sucesso seguida de recarga da lista: aplique a resposta da ação na linha antes da recarga e diga o que acontece se a recarga falhar.
- Botão que abre janela de outra história: diga para onde volta o foco ao fechar a janela, no FR e na tarefa.
- Renumerar tarefas para a ordem de execução atualiza também as referências do plano (guarda, entrega, specs vizinhas).

## Aprendido na HU-018

- Ao trocar o pedido de merge em que tarefas condicionadas de uma spec entram, revise todas as passagens que citam o pedido antigo, inclusive a pesquisa e o guia rápido.
- Cenário do guia rápido de spec vizinha escrito com condição ("se a HU-X já estiver entregue"): a HU que resolve a condição reescreve o passo dizendo qual teste confere o quê.
- Ordem alfabética definida em spec de dados: diga onde é aplicada (serviço com `Collator` ou banco com collation) e o desempate final.

## Aprendido na HU-019

- História cujo comportamento já é entregue por specs anteriores: abra a spec com uma tabela "parte da HU / spec dona / onde", sem rota nem migration nova.
- Casos de borda de uma história de consolidação: diga em cada um onde é provado (tarefa desta spec ou cenário do guia rápido da spec dona).
- Teste de tela sobre banco compartilhado entre arquivos: compare a diferença do valor antes e depois da ação, não valores absolutos.
- Número usado como exemplo num critério precisa ser o da massa do modelo de dados, não de outro cenário.

## Aprendido no lote paralelo das HU-016 a HU-019

- Duas specs irmãs decidiram o mesmo ponto de modos opostos (a janela lê o pedido no servidor contra a janela recebe o item da lista): na integração vale a spec dona do componente, e a outra registra a decisão nas Clarifications como "A confirmar", com a alternativa descartada.
- Duas specs irmãs criaram a mesma peça (exceção, constante de mensagem, campos do DTO, teste Playwright): fixe um dono pela ordem de implementação, faça a outra citar "da spec N" e acerte as contagens em cadeia (constantes 13, 14 e 15).
- Propriedade de aviso usada por três specs na mesma página (`aoRegistrarPedido`): a primeira a ser implementada a cria; as outras a reaproveitam e citam a dona.
- Teste de tela da irmã condicionado à HU atual (reimprimir pela lista): a HU atual não cria outro arquivo para o mesmo cenário; executa o da dona por referência no seu pedido de merge.
- Depois do merge, textos de "reserva de migration sem uso" e "escrita em paralelo" viram ruído: o integrador os retira.

## Aprendido na HU-020

- Componente novo que repete textos de outro na mesma janela ou página (comanda e cupom, prévia do cardápio e lista de itens): desenhe só o escolhido, ou liste os testes vizinhos que buscam pelo texto na página inteira e mande buscá-los dentro do próprio componente.
- Botão novo cujo nome contém o de um botão existente (`Imprimir cupom e comanda` e `Imprimir`): o Playwright casa nome por trecho; liste os testes vizinhos que procuram o botão antigo e mande usar correspondência exata.
- Conteúdo que uma história irmã reaproveita (comanda impressa e comanda em texto): defina uma única função de montagem, com o formato de cada campo; a irmã só formata o resultado.

## Aprendido na HU-021

- Seção que some por um estado do registro (cancelado) numa janela que lê ao abrir: diga se o estado é o lido na abertura ou relido, e o que acontece quando muda em outra aba com a janela aberta.
- Duas ações que abrem a mesma janela (`WhatsApp` e `Reimprimir`): diga o que distingue as aberturas (foco inicial) e quem passa a indicação.
- Teste de spec anterior que confere a falta de um elemento entregue depois ("nenhum `WhatsApp` antes da HU-021") quebra quando a HU chega: liste-o e crie tarefa de ajuste.
- Cenários do guia rápido executados em sequência: um passo que cancela um registro não pode ser seguido de cenário que usa o mesmo registro como ativo.

## Aprendido na HU-022

- Plano escrito antes do `tasks.md` cita números de tarefa: depois de gerar as tarefas, confira cada "T0XX" citado no plano, na pesquisa e no guia rápido.
- Função usada dentro e fora de janela (campo temporário da cópia): diga o comportamento nos dois lugares, para a trava de foco da janela não recusar o campo e a tela sem janela não quebrar.
- Permissão de navegador nos testes de tela (área de transferência): conceda no próprio arquivo de teste, sem mexer na configuração comum.

## Aprendido na HU-023

- Elemento desativado que não recebe foco: não peça `Enter` sobre ele no teste nem no guia rápido; diga "pulado pela tecla Tab" e "o clique não abre nada".
- Teste de tela que precisaria de um estado global do banco compartilhado (todos os itens inativos): intercepte a leitura no Playwright ou prove na função pura.
- Frase "nenhum pedido ao servidor" num teste que também cadastra pela tela: limite a frase ao intervalo dos toques que ela prova.

## Aprendido no lote paralelo das HU-020 a HU-023

- Irmã que "completa" uma peça da dona (botão e função de cópia): se a dona já cobre o comportamento, as tarefas da irmã viram conferência por referência, sem código; os detalhes que só a irmã pedia (campo dentro da janela, foco de volta) sobem para o contrato e as tarefas da dona, e detalhe divergente (`aria-live` no botão contra `role="status"` oculto) segue a dona.
- Duas irmãs com funções de mesmo resultado (link `wa.me` sem número, montagem do conteúdo da comanda): fique com a da dona, com parâmetro opcional se preciso, sem mudar a saída; a outra cita "da spec N".
- Condição de ordem de implementação escrita em paralelo ("se a HU-021 for implementada antes desta, ajuste também..."): com a ordem numérica fixada no merge, a condição vira afirmação ou some.
- Tarefa de alinhamento do protótipo prevista para "outro pedido de merge da documentação": nomeie desde o plano o pedido de merge de consolidação do lote, para não sobrar texto de um pedido que não existe.

## Aprendido na HU-024

- Banco compartilhado por toda a suíte de integração e regra com limite global de linhas (50 contas): dê a cada classe de teste um prefixo próprio e um teto de linhas, com a soma abaixo do limite, e diga que nenhuma classe altera o registro comum.
- Teste que prova "com sessão não recebe `401`" numa rota que grava ou conta tentativa: mande usar corpo que é recusado antes de qualquer efeito, para o teste não mudar dados nem contar para o bloqueio.
- Uma classe de teste do Spring tem um único contexto: dois cenários de configuração diferentes (banco vazio com e sem variáveis) vão em classes separadas ou em teste unitário.
- Cabeçalho posto pelo filtro e de novo pela resposta (`Cache-Control`) sai duplicado: diga qual escreve e com que método substitui o anterior.
- Recusa que precisa gravar algo (tentativa errada no bloqueio) não pode ser exceção dentro da transação, que desfaz a gravação: devolva um resultado e monte a resposta fora do serviço.
- Rota protegida que recusa uma senha conferida: não responda `401`, que a tela trata como sessão perdida; use `400` no campo.
- Constante ou variante de tipo citada no modelo de dados, no contrato e nas tarefas: confira o lugar e o intervalo ("de X a Y") contra a tabela de origem, contando as linhas.

## Aprendido na HU-025

- História de publicação e operação: separe em cada tarefa quem a faz (agente, que só escreve arquivos, ou responsável, que roda os roteiros e faz os passos de administrador) e diga, para cada roteiro, quem o roda e onde.
- Roteiro chamado por chave SSH com `command=` fixo recebe o pedido em `SSH_ORIGINAL_COMMAND`, não em argumento: diga o formato aceito e a recusa do resto.
- Teste de restauração comparado com o banco em uso falha quando o banco muda depois da cópia: guarde a conferência junto da cópia e compare com ela.
- Conferir que um banco "não mudou" pelo último registro não pega estorno nem alteração: compare a conferência inteira.
- Código de saída comum a vários roteiros: confira que todos os roteiros usam o código com o mesmo sentido.
- Arquivo executável importado por um teste: diga que a execução só roda quando o arquivo é chamado direto.
- Extensão de arquivo nova (`.mjs`): confira se o lint e o teste do repositório a alcançam pelos padrões de arquivo deles.
- Composição Docker com segredos no `.env`: diga a forma única de chamar a composição e de onde vem cada variável interpolada.
- Meta de tempo comparada com um ensaio: compare só as etapas que o ensaio mede.
- Portão ou passo que pede uma conferência precisa de um roteiro que a produza, ou de outra prova escrita no lugar.
