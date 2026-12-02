# Checklist de qualidade da especificação: Avisar o cliente pelo WhatsApp

**Propósito**: validar a completude e a qualidade da especificação antes de seguir para o planejamento
**Criado em**: 2026-12-02
**Funcionalidade**: [spec.md](../spec.md)

## Qualidade do conteúdo

- [x] Nenhum detalhe de implementação (linguagens, frameworks, APIs)
- [x] Foco no valor para o usuário e nas necessidades do negócio
- [x] Escrito para as partes interessadas não técnicas
- [x] Todas as seções obrigatórias preenchidas

## Completude dos requisitos

- [x] Nenhum marcador de esclarecimento pendente remanescente
- [x] Requisitos testáveis e sem ambiguidade
- [x] Critérios de sucesso mensuráveis
- [x] Critérios de sucesso independentes de tecnologia (sem detalhes de implementação)
- [x] Todos os cenários de aceite definidos
- [x] Casos de borda identificados
- [x] Escopo claramente delimitado
- [x] Dependências e suposições identificadas

## Prontidão da funcionalidade

- [x] Todos os requisitos funcionais têm critérios de aceite claros
- [x] Os cenários de uso cobrem os fluxos principais
- [x] A funcionalidade atende aos resultados mensuráveis definidos nos Critérios de Sucesso
- [x] Nenhum detalhe de implementação vaza para a especificação

## Observações

- Especificação derivada da HU-021, da constituição (Artigo II: WhatsApp sem custo, links `wa.me` sem API; Artigo VIII: telefone só com dígitos, `55` no link, mensagens sem alterar o pedido nem o caixa, pedido cancelado sem mensagem) e do protótipo validado (`AvisoWhatsApp.jsx`, `BotaoCopiar.jsx` e `mensagemPedido` em `utils.js`), com os mesmos textos.
- O endereço `wa.me` e o nome `Abrir no WhatsApp` aparecem na spec porque são regra da constituição e texto da tela, não escolha de implementação.
- As decisões tomadas no modo automático estão nas Clarifications; as que o protótipo não responde foram confirmadas pelo responsável em 02/12/2026 ("Decidido").
- O pedido e o telefone são da HU-015, a janela do pedido da HU-016, o botão `WhatsApp` da lista da HU-017, a comanda da HU-020, a comanda em texto da HU-022 e o cardápio para enviar da HU-023.
