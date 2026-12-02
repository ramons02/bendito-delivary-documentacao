# Modelo de Dados: Cardápio para enviar ao cliente

Esta história não cria tabela, coluna nem migration. Ela lê os itens que a aba Cardápio já mostra (spec 014) e monta um texto que não é guardado.

## Item do cardápio (spec 014, só leitura)

| Campo | Tipo na tela | Uso nesta história |
|---|---|---|
| `id` | número | Desempate da ordem alfabética |
| `nome` | texto | Linha do texto, como está gravado |
| `preco` | texto decimal com ponto, como `"28.00"` | Formatado como `R$ 28,00`, com espaço comum |
| `ativo` | booleano | Só os `true` entram no texto |

## Texto do cardápio (derivado, não guardado)

Montado por `textoCardapio(itens)`, a cada mudança da lista da página.

Com ao menos um item ativo, as linhas, separadas por `\n`, sem `\n` no fim:

```text
Cardápio do Bendito Fogão

<nome>: <preço>
<nome>: <preço>

Feito no dia, feito com amor!
```

Sem itens ativos, o texto é só `Cardápio do Bendito Fogão`.

Regras:

- Só itens com `ativo` `true`.
- Ordem por `compararItensPorNome`: `Intl.Collator('pt-BR', { sensitivity: 'base' })` sobre o nome e, no empate, `id` crescente.
- Preço: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` sobre `Number(preco)`, com o U+00A0 trocado por espaço comum.
- Nome sem nenhum escape, mesmo com `*`, `_` ou `~`.

## Link do WhatsApp (derivado)

`linkWhatsApp(null, texto)`, da spec 021, devolve `https://wa.me/?text=` mais `encodeURIComponent(texto)`. Só é usado com ao menos um item ativo.

## Massa do guia rápido e dos testes de tela

| id (ordem de cadastro) | Nome | Preço | Situação |
|---|---|---|---|
| 1 | Marmita grande | `28.00` | ativo |
| 2 | Suco natural | `8.50` | ativo |
| 3 | Água mineral | `4.00` | ativo |
| 4 | Prato antigo | `30.00` | inativo |
| 5 | Bolo de pote | `9.00` | ativo |

Texto esperado:

```text
Cardápio do Bendito Fogão

Água mineral: R$ 4,00
Bolo de pote: R$ 9,00
Marmita grande: R$ 28,00
Suco natural: R$ 8,50

Feito no dia, feito com amor!
```

Como os testes de tela rodam sobre banco compartilhado entre arquivos, os testes desta história cadastram os itens com um sufixo próprio da execução e conferem as linhas deles e a posição relativa entre eles, não o texto inteiro. O caso sem itens ativos não inativa o cardápio do banco: o teste de tela responde à leitura da lista com uma relação só de inativos, por interceptação da rota no Playwright.
