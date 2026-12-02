# Checklist de qualidade da especificação: Montar e registrar pedido

**Propósito**: validar a completude e a qualidade da especificação antes de seguir para o planejamento
**Criado em**: 2026-12-01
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

- Especificação derivada da HU-015, da constituição (Artigo VIII) e do protótipo validado (`Pedidos.jsx`, `BlocoTroco.jsx`, `App.jsx` e `utils.js`), com os mesmos textos de tela.
- A relação entre pedido e venda está na Visão geral e no FR-013 e FR-014: uma venda por pedido, gravadas juntas, com os valores do caixa só na venda.
- As decisões tomadas no modo automático estão nas Clarifications, todas confirmadas pelo responsável em 02/12/2026 ("Decidido"), menos a do telefone, que segue o protótipo e a constituição.
- O cardápio é da HU-014, o registro de venda das HU-003 e HU-004, o cupom da HU-016, a lista e o cancelamento da HU-017 e os itens vendidos da HU-018.
