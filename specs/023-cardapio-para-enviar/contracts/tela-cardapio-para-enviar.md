# Contrato de Tela: Cardápio para enviar

Contrato do front-end da seção `Cardápio para enviar`, na aba Cardápio. Esta história não cria nem altera rota da API: a lista vem do `cardapioService.listar({ incluirInativos: true })` da spec 014, já chamado pela `CardapioPage`, e as rotas continuam protegidas pela sessão da HU-013.

## Funções puras

`src/utils/itemCardapio.js` (arquivo da spec 014, estendido):

- `compararItensPorNome(a, b)`: compara `a.nome` e `b.nome` com `Intl.Collator('pt-BR', { sensitivity: 'base' })`; no empate, `a.id - b.id`. A `CardapioPage` passa a usá-la na ordem dentro de cada grupo da lista, sem mudar a ordem definida pela spec 014.

`src/utils/textoCardapio.js` (novo):

- `textoCardapio(itens)`: recebe a lista da página (ativos e inativos) e devolve o texto do [data-model.md](../data-model.md). Não altera a lista recebida.
- `linkWhatsApp(null, texto)`, de `src/utils/whatsapp.js` (spec 021): devolve `https://wa.me/?text=` mais `encodeURIComponent(texto)`.

## Textos fixos

Em `src/constants/cardapio.js` (arquivo da spec 014, estendido):

| Texto | Uso |
|---|---|
| `Cardápio para enviar` | Título da seção |
| `Lista só os itens ativos, com preço, pronta para colar na conversa ou no status do WhatsApp.` | Texto de ajuda |
| `Cardápio do Bendito Fogão` | Primeira linha do texto |
| `Feito no dia, feito com amor!` | Última linha do texto com itens (Artigo III) |
| `Abrir no WhatsApp` | Rótulo do link |
| `Copiar cardápio` | Rótulo do botão de copiar |

`Copiado` e `Não foi possível copiar` são do botão de copiar da spec 021.

## Componente `CardapioParaEnviar`

`src/components/CardapioParaEnviar.jsx`, propriedade `itens` (a lista da página).

Estrutura, nesta ordem, dentro de uma `section` rotulada pelo título:

1. Título `Cardápio para enviar`.
2. Texto de ajuda.
3. `<pre>` com `textoCardapio(itens)`, com quebra automática das linhas longas.
4. Com ao menos um item ativo: link `Abrir no WhatsApp` com `href` igual a `linkWhatsApp(null, texto)`, `target="_blank"` e `rel="noopener noreferrer"`. Sem item ativo: o mesmo elemento `<a>` sem `href`, com `role="link"`, `aria-disabled="true"` e a classe de aparência desativada; não recebe foco pela tabulação e não abre nada.
5. `BotaoCopiar` da spec 021 com `texto` igual ao da prévia e rótulo `Copiar cardápio`, sempre disponível; fora de janela, `copiarTexto` recebe nenhum `recipiente` e usa `document.body`.

O texto é recalculado a cada renderização a partir de `itens`; não há estado próprio além do estado do botão de copiar. Nenhuma ação do componente chama serviço.

## Integração com a `CardapioPage`

- A página renderiza `<CardapioParaEnviar itens={lista} />` depois do formulário `Novo item do cardápio` e da lista `Itens do cardápio`, ocupando a largura inteira da aba.
- A seção só é renderizada quando a lista foi lida com sucesso. Enquanto a leitura está em andamento (primeira leitura, `Tentar de novo` e a nova leitura depois de `Item do cardápio não encontrado.`) e depois de uma falha de leitura, ela não é renderizada.
- `lista` é o estado de itens gravados da página: muda no sucesso do cadastro, da edição, da inativação e da reativação (spec 014), e não muda com o que é digitado numa edição aberta nem com gravação recusada ou com falha.

## Garantias

- Abrir o WhatsApp e copiar não fazem nenhum pedido ao servidor e não alteram o cardápio nem o caixa.
- O texto da prévia, o texto copiado e o texto do link, decodificado, são iguais.
