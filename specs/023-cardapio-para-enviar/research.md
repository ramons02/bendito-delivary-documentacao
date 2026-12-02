# Pesquisa: Cardápio para enviar ao cliente

Fase 0 do plano. Não restou nenhuma dúvida técnica em aberto. As decisões tomadas no modo automático foram confirmadas pelo responsável em 02/12/2026 e também estão nas Clarifications da spec.

## 1. Origem dos itens da prévia

- **Decisão**: a prévia usa a lista de itens que a `CardapioPage` da spec 014 já guarda no estado (`listar({ incluirInativos: true })`), filtrando os ativos na tela. Nenhuma leitura nova. **Decidido (confirmado pelo responsável em 02/12/2026).**
- **Justificativa**: a lista da página já é atualizada sem nova leitura depois de cada cadastro, edição, inativação e reativação gravados (spec 014, FR-010, FR-015 e FR-017). Derivar a prévia do mesmo estado deixa os dois sempre iguais e cumpre os critérios da HU sem pedido ao servidor.
- **Alternativas consideradas**: ler `GET /api/v1/itens-cardapio` sem parâmetro (só ativos), como a spec 014 previa, descartada por fazer duas leituras na mesma aba e exigir uma nova leitura depois de cada gravação para a prévia não ficar atrasada; uma rota que devolvesse o texto pronto, descartada porque o texto é apresentação e não regra do servidor.
- **Efeito na spec 014**: as passagens que diziam que a HU-023 lê a relação de ativos (FR-024 e Assumptions da spec, contrato e modelo de dados) passam a dizer que ela usa a lista da aba. A rota não muda.

## 2. Seção durante o carregamento e a falha

- **Decisão**: a `CardapioPage` só monta a seção quando a lista foi lida com sucesso; enquanto carrega (inclusive na nova leitura depois de `Item do cardápio não encontrado.`) e depois de uma falha, a seção não aparece. **Decidido (confirmado pelo responsável em 02/12/2026).**
- **Justificativa**: a spec 014 já não mostra lista antiga durante a leitura nem na falha (FR-013). Uma prévia vazia nesse momento pareceria um cardápio sem itens e poderia ser enviada por engano.
- **Alternativas consideradas**: mostrar a prévia só com o título, descartada pelo motivo acima; mostrar um aviso próprio na seção, descartada por acrescentar texto que o protótipo não tem.

## 3. Formato do texto e do preço

- **Decisão**: título `Cardápio do Bendito Fogão`, linha vazia, `Nome: R$ 28,00` por item ativo, linha vazia e `Feito no dia, feito com amor!`; sem itens ativos, só o título. O preço é formatado do texto decimal recebido (`"28.00"`) com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`, a mesma formatação da lista da aba, e o espaço não separável U+00A0 que ele traz depois de `R$` é trocado por espaço comum no texto do cardápio.
- **Justificativa**: o formato é o do protótipo validado (`textoCardapio`). O espaço comum deixa o texto colado igual em qualquer aplicativo e permite comparar o texto nos testes sem normalizar. O preço tem no máximo duas casas e no máximo `99999.99` (spec 014), então a conversão para número na formatação não perde precisão.
- **Alternativas consideradas**: manter o U+00A0 do `Intl.NumberFormat`, como o protótipo, descartada pelo motivo acima (divergência registrada; protótipo alinhado na consolidação do lote, decisão do responsável em 01/12/2026); montar o preço por troca de texto, descartada por repetir a formatação de moeda que o app já usa.

## 4. Ordem alfabética

- **Decisão**: extrair a comparação de nomes que a `CardapioPage` da spec 014 usa (`Intl.Collator('pt-BR', { sensitivity: 'base' })`, empate pelo `id`) para a função pura `compararItensPorNome(a, b)` em `src/utils/itemCardapio.js`, usada pela lista e pelo texto.
- **Justificativa**: a HU pede ordem alfabética, e a lista da aba já define uma. Uma única função garante a mesma ordem nos dois lugares. A lista continua com os ativos primeiro; o texto só tem ativos.
- **Alternativas consideradas**: repetir o `Collator` no texto, descartada pelo risco de as duas ordens se separarem; `localeCompare` sem desempate, como o protótipo, descartada porque `Água mineral` e `agua mineral` empatam com a sensibilidade de base.

## 5. Link do WhatsApp

- **Decisão**: `linkWhatsApp(null, texto)` da spec 021, que com telefone nulo devolve `https://wa.me/?text=` seguido de `encodeURIComponent(texto)`. O botão habilitado é um link `<a>` com `target="_blank"` e `rel="noopener noreferrer"`. Desativado, é o mesmo `<a>` sem `href`, com `role="link"`, `aria-disabled="true"` e a classe de aparência desativada, fora da ordem de tabulação.
- **Justificativa**: o link sem número deixa o atendente escolher o contato (HU). Sem `href`, nem o clique nem o teclado abrem nada; o `role="link"` mantém o elemento anunciado como link indisponível, como o teste do protótipo procura. A spec 021 define a forma sem telefone justamente para esta história, então uma única função monta os links `wa.me`.
- **Alternativas consideradas**: função própria `linkCardapioWhatsApp(texto)`, com o mesmo resultado, descartada para não repetir a montagem do link da spec 021; `<button disabled>` no estado desativado, descartada por trocar o papel do elemento entre os estados; manter o `href` com bloqueio só por estilo, como o protótipo, descartada porque o teclado ainda abre o link.

## 6. Botão de copiar

- **Decisão**: reaproveitar o botão de copiar e a função de cópia da spec 021 (`BotaoCopiar` e `copiarTexto`), com o rótulo `Copiar cardápio`: `Copiado` por dois segundos, `Não foi possível copiar` na falha, alternativa para navegador sem área de transferência.
- **Justificativa**: o mesmo comportamento já é pedido pela HU-021 e pela HU-022; a spec 021 é a primeira a ser implementada e fica como dona (lição do lote 016 a 019).
- **Alternativas consideradas**: um botão próprio desta história, descartado por duplicar a peça.

## 7. Prévia

- **Decisão**: elemento `<pre>` com quebra de linha automática (`white-space: pre-wrap` e `overflow-wrap: anywhere`), na fonte do texto, como o protótipo (`.whats-previa`). A seção é uma `section` rotulada pelo título `Cardápio para enviar`.
- **Justificativa**: preserva as linhas vazias do texto e não cria rolagem lateral em celular (Artigo VII).
- **Alternativas consideradas**: campo de texto somente leitura, descartado por parecer editável.

## 8. Testes das specs vizinhas

- **Decisão**: os testes de tela da spec 014 que procuram um item pelo texto na página inteira passam a procurá-lo dentro da lista `Itens do cardápio`, sem mudar o que conferem.
- **Justificativa**: a prévia repete os nomes e preços dos itens ativos; no Playwright, `getByText('Marmita grande')` passaria a achar dois elementos e falharia pelo modo estrito. No Vitest, `getByText` com texto exato não acha o `<pre>`, cujo texto inteiro é outro, mas o arquivo da página é conferido do mesmo jeito.
- **Alternativas consideradas**: esconder a prévia da árvore de acessibilidade, descartada por tirar o conteúdo de quem usa leitor de tela.
