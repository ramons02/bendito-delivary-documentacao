# Modelo de dados: Publicar a produção

Esta funcionalidade não cria tabela nem migration. O banco da produção tem o mesmo esquema da homologação, criado pelas migrations V1 a V16 da API na primeira subida da produção vazia. Na troca, só os itens do cardápio são levados da homologação, pela API (revisão de 11/12/2026). Este documento descreve os registros de operação: ambientes, versões publicadas, cópias e a saída da conferência.

## Ambiente

| Campo | Homologação | Produção |
|---|---|---|
| Ramo | `dev` | `main` |
| Projeto do Vercel | `bendito-fogao-homolog` | `bendito-fogao` |
| Configuração de repasse | `vercel.json` | `vercel.producao.json` |
| API | Render, `bendito-fogao-homolog-api` | VPS, composição `bendito-prod`, serviço `bendito-api` |
| Banco | Render PostgreSQL 17 | VPS, serviço `bendito-banco`, PostgreSQL 17, volume `bendito_prod_banco` |
| Segredos | Variáveis do serviço no Render | `/opt/bendito/prod/.env` e cofre do responsável |
| Publicação | Como hoje: a API pelo Render, da `dev`; a tela pelo `publicar-tela.js homologacao` | Sozinha a cada envio para a `main`: a API pelo fluxo `publicar-producao.yml` da API, a tela pelo do app, com os segredos no environment `producao` |
| Cópia de segurança | Nenhuma (o banco gratuito do Render não tem) | Manual, sob demanda, cifrada, na máquina do responsável; uma cópia local antes de cada publicação da API, 3 guardadas na VPS; CSV mensal do cliente |

## Versão publicada

- **Tela**: commit escrito no resumo da execução do fluxo de publicação do app (ou mostrado pelo `publicar-tela.js`, na publicação de reserva).
- **API na VPS**: `IMAGEM_ATUAL` e `IMAGEM_ANTERIOR` em `/opt/bendito/prod/imagem.env`, cada uma `ghcr.io/ramons02/bendito-delivary-api@sha256:<64 hex>`. O commit vem do rótulo `org.opencontainers.image.revision` da imagem e aparece na linha `Publicado:` do registro do fluxo da API. O esquema do banco acompanha a imagem: as migrations dela são aplicadas na subida, e a volta à imagem anterior não as desfaz.

## Cópia de segurança

- **Como**: manual, por `baixar-copia.sh` na máquina do responsável, que chama o `copia-seguranca.sh` na VPS, quando o responsável ou o cliente pedir; sem agendamento e sem serviço pago (emenda 1.7.0).
- **Nome**: `bendito-prod-AAAAMMDD-HHMMSS.dump.age`, com data e hora de Brasília do início da cópia.
- **Local**: a pasta escolhida pelo responsável na máquina dele, e onde mais ele decidir, sempre fora da VPS. Nada da cópia fica na VPS.
- **Conteúdo**: saída de `pg_dump --format=custom` do banco inteiro, cifrada com a chave pública `age` da produção do Bendito Fogão.
- **Conferência da cópia**: `bendito-prod-AAAAMMDD-HHMMSS.conferencia.age`, a saída da conferência tirada logo depois do `pg_dump`, cifrada com a mesma chave e baixada junto, com o mesmo nome base.
- **Guarda**: quantas cópias guardar é decisão do responsável. No mínimo uma antes da troca, uma logo depois da troca e uma antes de cada mudança de infraestrutura.
- **Cópia local de antes da publicação**: `/opt/bendito/copias-locais/bendito-prod-AAAAMMDD-HHMMSS.dump`, sem cifra, `600`, dono `deploy`, feita pelo `publicar.sh` antes de trocar a imagem; ficam as 3 mais recentes (A confirmar). É o ponto de volta da publicação, não cópia de segurança.
- **Cópia do cliente**: o CSV do histórico (HU-011), baixado pelo cliente todo mês e antes da troca, guardado por ele.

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

## Item do cardápio levado (`levar-cardapio.sh`)

Lido da homologação e gravado na produção pela API, sem tabela nova: `nome` (comparado em minúsculas, como o índice único `lower(nome)`), `preco` (texto com duas casas e ponto, como `28.00`) e `ativo`. A conferência é a lista `nome | preco | ativo` em ordem de nome, igual nos dois ambientes.

## Janela da troca

Registrada no fim do `roteiro-da-troca.md` da infra pelo agente, com os dados entregues pelo responsável (T069), sem dados do cliente: data, hora do congelamento, hora do roteiro do cardápio, quantidade de itens conferidos, tempo total, resultado (`aceita` ou `desfeita`) e, se desfeita, o motivo e a data de reserva.
