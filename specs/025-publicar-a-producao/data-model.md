# Modelo de dados: Publicar a produção

Esta funcionalidade não cria tabela nem migration. O banco da produção tem o mesmo esquema da homologação, criado pelas migrations V1 a V16 da API e trazido pela cópia de domingo. Este documento descreve os registros de operação: ambientes, versões publicadas, cópias e a saída da conferência.

## Ambiente

| Campo | Homologação | Produção |
|---|---|---|
| Ramo | `dev` | `main` |
| Projeto do Vercel | `bendito-fogao-homolog` | `bendito-fogao-caixa` |
| Configuração de repasse | `vercel.json` | `vercel.producao.json` |
| API | Render, `bendito-fogao-homolog-api` | VPS, composição `bendito-prod`, serviço `bendito-api` |
| Banco | Render PostgreSQL 17 | VPS, serviço `bendito-banco`, PostgreSQL 17, volume `bendito_prod_banco` |
| Segredos | Variáveis do serviço no Render | `/opt/bendito/prod/.env` e cofre do responsável |
| Cópia de segurança | Nenhuma | Diária, 7 guardadas, no R2 |

## Versão publicada

- **Tela**: commit mostrado pelo `publicar-tela.js` no fim da publicação.
- **API na VPS**: `IMAGEM_ATUAL` e `IMAGEM_ANTERIOR` em `/opt/bendito/prod/imagem.env`, cada uma `ghcr.io/ramons02/bendito-delivary-api@sha256:<64 hex>`. O commit vem do rótulo `org.opencontainers.image.revision` da imagem.

## Cópia de segurança

- **Nome**: `bendito-prod-AAAAMMDD-HHMMSS.dump.age`, com data e hora de Brasília do início da cópia.
- **Local**: `bendito/prod/` no armazenamento R2 do responsável, com credencial só para esse local.
- **Conteúdo**: saída de `pg_dump --format=custom` do banco inteiro, cifrada com a chave pública `age` da produção do Bendito Fogão.
- **Conferência da cópia**: `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`, a saída da conferência tirada logo depois do `pg_dump`, cifrada com a mesma chave e enviada junto, com o mesmo nome base.
- **Guarda**: as 7 cópias mais recentes, cada uma com a sua conferência (A confirmar).

## Saída da conferência (`conferir-contagens.sql`)

Texto, uma linha por item, campos separados por `;`, nesta ordem:

1. Sete linhas `tabela;<nome>;<quantidade de linhas>`, na ordem `conta_admin`, `marca`, `item_cardapio`, `pedido`, `item_pedido`, `lancamento` e `dia`.
2. Uma linha `migration;<maior versão do histórico do Flyway com sucesso>`.
3. Uma linha `ultimo_lancamento;<maior registrado_em de lancamento, em UTC, no formato AAAA-MM-DDTHH:MI:SSZ, ou vazio sem lançamentos>`.
4. Uma linha por dia, em ordem crescente de `id`: `dia;<id>;<data_inicio AAAA-MM-DD>;<estado>;<quantidade de lançamentos>;<vendas>;<despesas>;<sangrias>;<estornados>`.

Regras dos totais por dia (Artigo VIII):

- **vendas**: soma de `valor` dos lançamentos `tipo = 'VENDA'` com `estornado_em` nulo.
- **despesas**: soma de `valor` dos lançamentos `tipo = 'SAIDA'`, `categoria` diferente de `SANGRIA` e `estornado_em` nulo.
- **sangrias**: soma de `valor` dos lançamentos com `categoria = 'SANGRIA'` e `estornado_em` nulo.
- **estornados**: quantidade de lançamentos com `estornado_em` preenchido.
- **quantidade de lançamentos**: todos os do dia, estornados ou não.
- Somas sem lançamento valem `0.00`. Valores com duas casas decimais e ponto.

A comparação entre dois bancos é feita pelo `diff` das duas saídas: igual quando não há diferença nenhuma.

## Janela da troca

Registrada no fim do `roteiro-da-troca.md` da infra pelo agente, com os dados entregues pelo responsável (T057), sem dados do cliente: data, hora do congelamento, hora da cópia, tempo total, resultado (`aceita` ou `desfeita`) e, se desfeita, o motivo e a data de reserva.
