# Pesquisa: Cardápio de itens

Decisões de desenho tomadas a partir da HU-014, da constituição, do protótipo validado, das specs mescladas 001 a 011 e do código real do módulo `cardapio` em `bendito-delivary-api` (ramo `dev`). As decisões tomadas no modo automático foram confirmadas pelo responsável em 02/12/2026 e estão também nas Clarifications da spec.

## 1. Estender o módulo existente, sem recriar

- **Decisão**: manter o pacote `br.com.beneditofogao.business.cardapio`, a tabela `item_cardapio` da V1, o índice `unique_item_cardapio_nome` sobre `lower(nome)` e as classes atuais (`ItemCardapioModel`, `ItemCardapioDTO`, `ItemCardapioMapper`, `IItemCardapioRepository`, `ItemCardapioRepositoryImpl`, `IItemCardapioService`, `ItemCardapioService`, `IItemCardapioValidation`, `ItemCardapioValidation`, `ItemCardapioController`). Cada uma é alterada no que a spec pede, e só três classes são novas: `ItemCardapioEntrada`, `MensagensCardapio` e `ItemCardapioNaoEncontradoException`.
- **Justificativa**: o módulo já cobre o cadastro, a alteração, a listagem e a situação, e é o molde que as specs 002 a 007 citam. Recriá-lo deixaria duas versões da mesma regra.
- **Alternativas consideradas**: um módulo novo em `/api/v1/cardapio`, descartado por duplicar a tabela e as regras.

## 2. Prefixo das rotas (Decidido, confirmado pelo responsável em 02/12/2026)

- **Decisão**: `/api/v1/itens-cardapio`. O caminho `/api/itens-cardapio` deixa de existir.
- **Justificativa**: a spec 002 (research, decisão do prefixo) fixou `/api/v1/dias` e deixou o ajuste do módulo `cardapio` para depois. O repositório do app está vazio, então ninguém usa o caminho antigo. O `CorsConfig` mapeia `/api/**` e cobre o caminho novo sem mudança.
- **Alternativas consideradas**: manter sem versão, descartado por deixar dois padrões de caminho na API.

## 3. Controlador sem herdar do `GenericController`

- **Decisão**: o `ItemCardapioController` deixa de herdar do `GenericController` e declara as próprias rotas: `GET` da relação, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/inativar` e `PATCH /{id}/reativar`, com o `id` recebido como `String`. Some o `PATCH /{id}/toggle-status`. O `ItemCardapioService` continua herdando do `GenericService`.
- **Justificativa**: o `GenericController` recebe o `id` como `Long` (texto inválido vira erro de conversão e `500`, lição da HU-006), recebe `inativos` como `boolean` (mesmo problema, lição da HU-009) e expõe a troca de situação, que inverte o estado. Uma subclasse não consegue retirar as rotas herdadas, porque o Spring encontra as anotações do método da classe base. As specs 002, 003, 005, 006, 007 e 009 já fazem o mesmo nos controladores `DiaController` e `LancamentoController`. O `core/` não muda.
- **Alternativas consideradas**: manter a herança e só acrescentar rotas, descartado porque deixaria a troca de situação e os `500` disponíveis.

## 4. Inativar e reativar explícitos (Decidido, confirmado pelo responsável em 02/12/2026)

- **Decisão**: `PATCH /{id}/inativar` grava `ativo = false` e `PATCH /{id}/reativar` grava `ativo = true`, com `UPDATE ... SET ativo = ?`, e devolvem o item. Repetir a ação não é erro. Um novo método `definirAtivo(id, ativo)` no repositório; o `toggleStatus` do `AbstractRepository` continua no `core/`, sem uso por este módulo.
- **Justificativa**: o resultado não depende do estado anterior, então uma tela desatualizada não inverte o item por engano.
- **Alternativas consideradas**: `toggle-status`, descartado pelo motivo acima; uma rota única com corpo `{ "ativo": false }`, descartada por exigir mais uma validação de campo sem ganho.

## 5. Erros de campo e mensagens (Decidido, confirmado pelo responsável em 02/12/2026)

- **Decisão**: a validação lança `FieldValidationException` (`core/exceptions`), que o `GlobalExceptionHandler` devolve em `400` no formato `ErrorResponse`, com `[campo] mensagem`. As mensagens ficam na constante única `MensagensCardapio`. O nome repetido também é erro de campo, `[nome] Já existe um item com esse nome.`, tanto na conferência prévia quanto na violação do índice único.
- **Justificativa**: é o formato das HU-003 e HU-005, e a tela identifica o campo pelo texto entre colchetes. As mensagens de nome vazio, preço maior que zero e nome repetido são as do protótipo.
- **Alternativas consideradas**: `NegocioException` com `422`, como o módulo faz hoje, descartado porque não identifica o campo; usar o `executarComTratamentoDuplicidade` do `GenericService`, descartado porque devolve o texto genérico `Não foi possível salvar pois este registro já existe (Duplicidade detectada).` em `422`.

## 6. Preço como texto, com teto e casas decimais (Decidido, confirmado pelo responsável em 02/12/2026)

- **Decisão**: o corpo traz `preco` como texto decimal, com a regra de formato do `valor` da HU-003: sinal de menos opcional, dígitos, ponto e dígitos opcionais, espaços das pontas removidos, sem notação científica e sem sinal de mais. Ordem das verificações do preço: formato, casas decimais, maior que zero, teto. A resposta devolve `preco` como texto com duas casas, como o `valor` da venda.
- **Justificativa**: um texto no lugar de um número `BigDecimal` falharia na leitura do corpo e cairia no `500`. Com a mesma ordem da HU-003, `100000.00` recebe a mensagem do teto, `10.555` a das casas e `-5.00` a de maior que zero.
- **Alternativas consideradas**: manter `BigDecimal` no corpo, descartado pelo `500`; arredondar como o protótipo, descartado porque esconderia erro de digitação.

## 7. Entrada lida como texto e convertida depois da validação

- **Decisão**: o controlador monta `ItemCardapioEntrada(nome, preco)`, ambos `String`. O serviço apara as pontas do nome e do preço com `strip()` e trata o texto vazio como ausente, nessa ordem, antes da validação. `IItemCardapioValidation` passa a validar `ItemCardapioEntrada` (`IGenericValidation<ItemCardapioEntrada>`). Só depois de validada a entrada vira `ItemCardapioModel`, com o preço em `BigDecimal` de escala 2.
- **Justificativa**: lição das HU-003 e HU-004 (DTO com tipo forte vira erro de leitura) e regra de dizer quem normaliza e em que ordem.
- **Alternativas consideradas**: validar o `ItemCardapioModel` já convertido, descartado porque a conversão falharia antes da mensagem.

## 8. Item não encontrado com mensagem fixa

- **Decisão**: `ItemCardapioNaoEncontradoException`, em `business/cardapio`, estende `EntidadeNaoEncontradaException` e sobrescreve `getMessage()` para devolver `Item do cardápio não encontrado.`. O `GlobalExceptionHandler` já trata a classe base em `404` no formato `ApiResponse`. O `id` do caminho é conferido pelo `IdRotaFormato` da HU-007 (`business/dia`): dígitos ASCII `[0-9]+` dentro do alcance de `Long`, com zeros à esquerda aceitos; fora disso, a mesma recusa.
- **Justificativa**: o único construtor da `EntidadeNaoEncontradaException` monta `Item do cardápio com id 7 não encontrado(a)`, que não é texto fixo e não serve para um `id` inválido. A subclasse dá a mensagem fixa sem mudar o `core/`.
- **Alternativas consideradas**: acrescentar um construtor com mensagem ao `core/`, descartado pelo Artigo XII.

## 9. Ordem das verificações e transação

- **Decisão**: `criar(entrada)`: normalizar, validar campos, conferir nome repetido, gravar. `atualizar(id, entrada)`: normalizar, validar campos, conferir `id` e existência, conferir nome repetido ignorando o próprio item, gravar só `nome` e `preco`. `inativar(id)` e `reativar(id)`: conferir `id` e existência, gravar a situação. Cada ponto de entrada abre a própria transação (`@Transactional`), nunca um método interno. A violação do índice único na gravação vira a mesma `FieldValidationException` do nome repetido.
- **Justificativa**: mesma ordem da HU-003 (corpo antes do recurso). A conferência prévia dá a mensagem na maior parte dos casos; o índice cobre a corrida entre duas telas.
- **Alternativas consideradas**: conferir a existência antes do corpo, como o módulo faz hoje, descartado pela coerência com as demais rotas.

## 10. Restrições no banco (migration V12)

- **Decisão**: `V12__restringe_item_cardapio.sql` acrescenta `CHECK (preco <= 99999.99)` e `CHECK (nome = btrim(nome) AND nome <> '')` à tabela `item_cardapio`. Nenhuma coluna nova.
- **Justificativa**: o banco garante o teto e o nome sem espaços nas pontas mesmo que um caminho futuro esqueça a validação, como a spec 008 faz com as restrições do fechamento. O `strip()` do serviço remove os espaços em branco das pontas, então o nome gravado sempre atende ao `btrim`.
- **Alternativas consideradas**: sem migration, descartado porque a coluna `NUMERIC(10,2)` aceita até 99.999.999,99. A migration falha se houver linha que viole as restrições; nenhum ambiente tem cardápio de produção (o app ainda não existe), e o guia rápido confere a aplicação sobre uma base limpa. Decidido (confirmado pelo responsável em 02/12/2026): a V12 segue assim, sem corrigir dados. Alternativa descartada: a migration corrigir os dados (aparar o nome, limitar o preço) antes de criar as restrições, desnecessária sem cardápio em produção.

## 11. Ordem da lista e onde ela é feita (Decidido, confirmado pelo responsável em 02/12/2026)

- **Decisão**: o servidor devolve a relação por `id`, como o `AbstractRepository` já faz. A tela ordena: ativos primeiro e, em cada grupo, pelo nome com `Intl.Collator('pt-BR', { sensitivity: 'base' })`, empate pelo `id`.
- **Justificativa**: a ordem alfabética do português depende da colação do banco, que não está fixada. O protótipo ordena na tela, com `localeCompare(..., 'pt-BR')`.
- **Alternativas consideradas**: `ORDER BY ativo DESC, lower(nome)` no servidor, descartado pela colação.

## 12. Parâmetro `inativos`

- **Decisão**: `GET /api/v1/itens-cardapio` sem parâmetro ou com `inativos=false` devolve só os ativos; com `inativos=true`, todos. O parâmetro é lido como texto; outro valor é recusado com `[inativos] Informe true ou false.` em `400`.
- **Justificativa**: o mesmo caminho atende a aba Cardápio (todos) e a montagem de pedidos e o texto do cardápio (ativos), como o `GenericController` já fazia, sem o `500` de conversão.
- **Alternativas consideradas**: duas rotas, descartado por não trazer ganho.

## 13. Tela no front-end

- **Decisão**: `CardapioPage.jsx` (carrega a lista, ordena, mostra estados), `FormItemCardapio.jsx` (item novo), `ItemCardapioLinha.jsx` (linha com edição no próprio item e situação), `cardapioService.js` (cinco chamadas), `utils/itemCardapio.js` (validação pura com as mensagens da tela e a conversão do preço com vírgula para texto com ponto) e `constants/cardapio.js` (textos). Estado com `useState` e `useReducer`, sem biblioteca de estado (Artigo VII).
- **Justificativa**: espelha o `Cardapio.jsx` do protótipo, dividido para teste. A conversão do preço segue a do `lancamentoService` da HU-003.
- **Alternativas consideradas**: um único componente, como o protótipo, descartado porque dificulta os testes.
