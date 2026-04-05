# Architecture

## Data flow

1. **Registry** — `.swarm/config.yaml` (master) + `.swarm/repos/*.yaml` (projects).
2. **Skills** — markdown files; parsed sections for composition in briefs.
3. **Queen** — `task-classifier` (tags + **intent**: feature / bugfix / investigation / …) → `repo-selector` (widens candidates for bugs; expands `depends_on`) → `planner` → `approval-policy` (execution checklist, planning auto-approved) → `delegation-engine` → `execution-supervisor` → `final-summarizer`.
4. **Outputs** — `.swarm/runs/<uuid>/` artifacts for humans or a future LLM runner.

## Module map

| Area | Responsibility |
|------|----------------|
| `registry/config-store` | Load/save master config (Zod) |
| `registry/repo-registry` | Enumerate and parse repo YAML |
| `context/*` | Org/repo skills + prompt/brief assembly |
| `core/queen/*` | Planning, delegation, supervision, reporting |
| `tools/*` | Process and filesystem adapters |
| `core/validation/*` | Policy helpers (expand over time) |

## Extensibility

- Add agent types in `models/agent-task.ts`, `core/agents/base-agent.ts`, and optional `skills/agents/*.md`.
- Add tools under `src/tools/` and gate them via `MasterConfig.tools`.
- Plug an LLM by replacing or wrapping steps inside `queen-orchestrator` while keeping `ExecutionPlan` / `ExecutionReport` stable.
