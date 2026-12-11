# Contrato: repasse por ambiente e publicação da tela

Vale para o `bendito-delivary-app`. Nenhuma tela muda; muda só como cada ambiente é publicado e para onde a tela repassa `/api`.

## Ambientes

| Ambiente | Ramo | Projeto do Vercel | Endereço da tela | Configuração | Destino do repasse |
|---|---|---|---|---|---|
| `homologacao` | `dev` | `bendito-fogao-homolog` | `https://bendito-fogao-homolog.vercel.app` | `vercel.json` | `https://bendito-fogao-homolog-api.onrender.com/api/:path*` |
| `producao` | `main` | `bendito-fogao-caixa` | `https://bendito-fogao-caixa.vercel.app` | `vercel.producao.json` | `https://bendito-api.optisw.com/api/:path*` (endereço A confirmar) |

## Arquivos de configuração

- Os dois arquivos existem iguais na `dev` e na `main`.
- Os dois têm as mesmas chaves e os mesmos valores (`$schema`, `framework`, `buildCommand`, `outputDirectory`, `rewrites`), com uma única regra de repasse de origem `/api/:path*`. Só o `destination` dessa regra muda.
- O destino começa por `https://` e termina em `/api/:path*`. O da homologação aponta para `onrender.com`; o da produção, para o endereço interno da VPS, nunca para `onrender.com`.
- Conferido por `tests/unit/vercelAmbientes.test.js`.

## Roteiro `scripts/publicar-tela.js`

Uso: `node scripts/publicar-tela.js <homologacao|producao>`, rodado pelo responsável, na pasta do app, com a linha de comando do Vercel já autenticada.

Função pura exportada: `planoPublicacao({ ambiente, ramo, arvoreLimpa })`, que devolve `{ projeto, configuracao }` conforme a tabela de ambientes, ou lança `Error` com a primeira recusa, nesta ordem:

| Ordem | Situação | Mensagem |
|---|---|---|
| 1 | `ambiente` diferente de `homologacao` e `producao` | `Ambiente desconhecido: use homologacao ou producao.` |
| 2 | `producao` com `ramo` diferente de `main` | `A produção só é publicada da main.` |
| 3 | `homologacao` com `ramo` diferente de `dev` | `A homologação só é publicada da dev.` |
| 4 | `arvoreLimpa` falso | `Há mudanças não gravadas. Grave ou descarte antes de publicar.` |

A execução abaixo só roda quando o arquivo é chamado direto pelo `node`; importar o arquivo não publica nada.

Passos do roteiro, depois do plano aceito:

1. Lê o ramo (`git rev-parse --abbrev-ref HEAD`), a árvore (`git status --porcelain` vazio) e o commit (`git rev-parse --short HEAD`).
2. Liga a pasta ao projeto do ambiente (`vercel link --yes --project <projeto>`).
3. Publica: `vercel deploy --prod --local-config <configuracao>`.
4. Mostra, uma por linha: `Ambiente: <ambiente>`, `Projeto: <projeto>` e `Commit: <commit>`.

Recusa: mostra a mensagem e termina com código 2, sem chamar o Vercel. Falha do Vercel: termina com o código dele.

Conferido por `tests/unit/publicarTela.test.js` (função pura: os dois ambientes aceitos e as quatro recusas na ordem).

## Depois de publicar a produção (responsável)

1. Abrir `https://bendito-fogao-caixa.vercel.app`: página inicial com a marca e o cadeado.
2. Conferir a leitura aberta da marca em `https://bendito-fogao-caixa.vercel.app/api/v1/marca`: resposta `200` com a identidade da produção.
3. Nenhum dado de teste é gravado.
