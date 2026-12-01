# Checklist de qualidade da especificação: Registrar saída

**Propósito**: validar a completude e a qualidade da especificação antes de seguir para o planejamento
**Criado em**: 2026-12-01
**Funcionalidade**: [spec.md](../spec.md)

## Qualidade do conteúdo

- [x] Nenhum detalhe de implementação (linguagens, frameworks, APIs)
- [x] Foco no valor para o usuário e nas necessidades do negócio
- [x] Escrito para as partes interessadas não técnicas
- [x] Todas as seções obrigatórias preenchidas

## Completude dos requisitos

- [x] Nenhum marcador [NEEDS CLARIFICATION] remanescente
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

- Especificação derivada da HU-005 e da constituição do projeto, com foco no registro da saída no dia em andamento.
- As decisões do responsável de 2026-12-01 estão na seção Clarifications: saída da gaveta que deixa o saldo negativo é aceita, e a sangria sem origem vale gaveta, com Conta/PIX recusada.
- A venda pertence à HU-003, o troco à HU-004, o painel à HU-006, a listagem e o estorno à HU-007 e o pedido à HU-015.
- O campo da origem do recurso se chama `origemRecurso` no contrato, porque `origem` já indica o lançamento manual ou de pedido.
