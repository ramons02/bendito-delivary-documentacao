# Checklist de qualidade da especificação: Itens vendidos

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

- Especificação derivada da HU-018, da constituição (Artigo VIII, relação de itens vendidos) e do protótipo validado (`Pedidos.jsx`, `Detalhe.jsx`, `ItensVendidos.jsx` e `utils.js`), com os mesmos textos de tela.
- A regra de soma, agrupamento e ordem está nos FR-001 a FR-005; a seção da aba `Pedidos` nos FR-007 a FR-011; o detalhe e o CSV nos FR-012 a FR-014, que remetem às specs 010 e 011.
- As decisões tomadas no modo automático estão nas Clarifications: três confirmadas pelo responsável em 02/12/2026 (agrupamento pelo texto exato, momentos de atualização e carregamento e falha) e duas que seguem o protótipo e as specs vizinhas.
- O pedido é da HU-015, o cancelamento das HU-017 e HU-007, o detalhe da HU-010 e a exportação da HU-011.
