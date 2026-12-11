# Contrato: roteiro da troca de domingo

Feito pelo responsável. Os roteiros citados estão no [contrato da VPS](./producao-na-vps.md). Este texto é a base de `bendito-delivary-infra/producao/roteiro-da-troca.md`.

## Antes da janela (portões)

Todos verdes, senão a data é remarcada (FR-024):

| Portão | Como se confere |
|---|---|
| P1. Mesma versão nos dois lados | No Git da API, a `main` foi promovida da `dev` que está publicada na homologação, sem migration nova na `dev` depois disso, e o commit mostrado pelo `publicar.sh` na VPS é o dessa `main` |
| P2. Produção no ar | Guia rápido, cenários 1 a 4 |
| P3. Convivência | Guia rápido, cenários 5 e 6 |
| P4. Cópia e restauração | Guia rápido, cenários 7 a 9 |
| P5. Ensaio feito | Guia rápido, cenário 10, com o tempo medido |
| P6. Data combinada | Domingo combinado com o cliente com antecedência, fora do horário de vendas, antes de 03/01/2027 e com uma segunda data de reserva |
| P7. Atalhos prontos | Pedido de merge dos `.bat` com o endereço da produção aberto e conferido, ainda sem mesclar |

## Na janela

| Passo | Ação | Resultado esperado |
|---|---|---|
| 1. Congelar | Avisar o cliente que o sistema para; anotar a hora do congelamento | Ninguém usa a homologação |
| 2. Conferir o outro sistema | Abrir os endereços de `CONFERIR_OUTRO_SISTEMA` | Respondem |
| 3. Cópia só de leitura | `copiar-homologacao.sh <pasta>` na máquina do responsável | `homologacao.dump` e `homologacao-conferencia.txt`; anotar a hora da cópia |
| 4. Levar a cópia | Copiar os dois arquivos para a VPS, numa pasta de administrador com `600` | Arquivos na VPS |
| 5. Restaurar | `restaurar-producao.sh <homologacao.dump> <homologacao-conferencia.txt>` | `Produção restaurada e conferida.` |
| 6. Retirar as contas iniciais | `gravar-env.sh --remover-contas-iniciais`, sem reiniciar a API: com contas no banco as variáveis já são ignoradas (spec 024) | `Contas iniciais retiradas do .env.` |
| 7. Entrada do cliente | O cliente entra em `https://bendito-fogao-caixa.vercel.app` com o usuário e a senha de sempre | Sessão aberta, vendas do dia com os lançamentos de antes |
| 8. Atalhos | Mesclar o pedido dos `.bat`, copiar os dois para o balcão, retirar os favoritos da homologação, abrir `configurar-impressao.bat` e confirmar a impressora | O atalho abre a produção |
| 9. Impressão | Reimprimir um pedido já existente (spec 016) | Cupom impresso como antes, nada gravado |
| 10. Cópia da produção | `copia-seguranca.sh` à mão | `Cópia enviada: ...` |
| 11. Liberar | Avisar o cliente que pode usar a produção | Primeiro lançamento real: ponto sem volta |

## Volta (antes do passo 11)

Se o passo 5, 7, 8 ou 9 falhar (FR-030):

1. Não mesclar o pedido dos `.bat`; se já mesclado, copiar de volta a versão anterior para o balcão, que abre a homologação.
2. `restaurar-producao.sh --esvaziar`. A API fica parada até a data de reserva; antes dela, se o passo 6 já tiver sido feito, gravar de novo as contas iniciais com `gravar-env.sh`, porque a API não sobe com o banco vazio sem elas (spec 024).
3. Avisar o cliente que segue na homologação, sem perda de dados: nada foi gravado nela.
4. Registrar o motivo e marcar a data de reserva.

Depois do primeiro lançamento real na produção, não há volta para a homologação: correções seguem na produção, e desfazer dados só pela restauração de uma cópia, por decisão do responsável.

## Depois da janela

1. Fim do primeiro dia de uso: `copiar-homologacao.sh --so-conferencia <pasta nova>` e comparar com `diff` a conferência nova com a `homologacao-conferencia.txt` de domingo: sem diferença, a homologação não mudou depois da cópia (FR-032).
2. Apagar `homologacao.dump` e `homologacao-conferencia.txt` da VPS e da máquina do responsável.
3. Sete dias de produção estável: decidir o destino da homologação (A confirmar: apagar os dados reais e voltar a ser ambiente de teste).
