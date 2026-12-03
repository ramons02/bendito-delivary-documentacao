# Diretrizes de Orquestração SDD (speckit-orchestrator)

Este projeto utiliza **Spec-Driven Development** gerenciado pela skill `speckit-orchestrator`.

O Spec Kit (`.specify/`) e as specs (`specs/`) ficam neste repositório de documentação. O código fica
nos repositórios irmãos `bendito-delivary-api` (Spring Boot) e `bendito-delivary-app` (React), e a
infraestrutura em `bendito-delivary-infra`. A constituição vigente é `.specify/memory/constitution.md`.

## Regras de Execução
1. **Fluxo Obrigatório:** Constituição → Especificação → Clarificação → Plano Técnico → Tarefas → Auditoria → Implementação.
2. **Atualização de Estado:** Sempre que iniciar ou concluir um comando `/speckit-*` (e a cada tarefa do `/speckit-implement`), atualize `.specify/office-state.json` pelo script da skill, nunca à mão: `python3 ~/.claude/skills/speckit-orchestrator/painel/estado.py . --agente <chave> --status working|completed|idle --tarefa "..." [--feature <id>]`. O script recalcula `metrics` a partir dos `tasks.md`; o painel é o Escritório de Agentes em pixel art da skill (`painel/painel.html`).
3. **Execução Autônoma de Tarefas:** Durante `/speckit-implement`, execute uma tarefa por vez seguindo a ordem de `tasks.md`, rode os testes/linters aplicáveis e marque `[X]` somente após validação.
