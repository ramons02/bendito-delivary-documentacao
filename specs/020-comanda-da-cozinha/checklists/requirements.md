# Checklist de qualidade da especificação: Comanda da cozinha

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

- Especificação derivada da HU-020, da constituição (Artigos II, III, IV e VIII) e do protótipo validado (`CupomPedido.jsx`, função `Comanda`, e a folha `@media print` de `estilos.css`), com os mesmos textos da comanda.
- Os nomes de componentes citados nas Assumptions (`JanelaPedido`, `CupomPedido`, `PedidoDTO`) são das specs 015 e 016 e servem só para localizar a fronteira com elas.
- As decisões tomadas no modo automático estão nas Clarifications: as que estavam em aberto foram confirmadas pelo responsável em 02/12/2026 ("Decidido"); a data e a hora completas seguem a decisão do responsável de 01/12/2026, e o protótipo foi alinhado a ela.
- A janela, o cupom e a reimpressão são da HU-016, a lista com `Reimprimir` da HU-017, a função e a folha de impressão da HU-011, o WhatsApp da HU-021 e a comanda em texto da HU-022, que usa o conteúdo da comanda definido aqui.
