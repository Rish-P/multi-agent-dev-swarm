# Swarm Master (agentic swarm)

CLI-first **queen orchestration** for multi-repo work: register projects, load org/agent/repo skills, turn a single prompt into an **inspectable plan**, **worker briefs**, and an **execution report**. Tooling wraps shell, git, gcloud (optional), and repo validation commands with **approval gates** for risky patterns.

This repo implements the V1 described in `claude-flow-swarm-master-spec.md`.

## Requirements

- Node.js **18.18+** (20+ recommended)

## Install

```bash
cd "/path/to/agentic swarm"
npm install
npm run build
```

Link the CLI (optional):

```bash
npm link
# then, from any directory:
swarm --help
```

Or run via npm scripts / `npx`:

```bash
npm run swarm -- init --yes
```

## Quick start

```bash
npm run swarm -- init --yes
npm run swarm -- repo add          # interactive
npm run swarm -- repo list
npm run swarm -- skill validate
npm run swarm -- doctor
npm run swarm -- plan "Add tests for the payments webhook flow"
npm run swarm -- task run --prompt "Implement camera health summary API and dashboard card" --plan-only
```

Each `task run` writes a run folder under `.swarm/runs/<uuid>/`:

- `plan.json` — structured plan (includes **intent** + **repo selection notes**)
- `briefs/*.md` — per-worker prompts (paste into your IDE agent)
- `APPROVAL.md` + `approval-manifest.json` — **execution** checklist (code edits, deps, schema, service risk)
- `context-bundle.md` — org + repo context
- `execution-report.md` / `execution-report.json`

## Planning vs execution approval

- **Planning is auto-approved**: the queen always writes the plan, briefs, and reports with **no interactive prompt**.
- **Repo routing** uses the prompt **intent** (feature vs bugfix vs investigation, etc.): bugs/investigations **widen** candidate repos and pull in `depends_on` neighbors when matches are weak.
- **Human approval is expected before execution** for: **source code changes**, **new/changed dependencies**, **schema/migrations**, and **high-risk service/infra** work — see `APPROVAL.md` per run. Toggle categories under `approval.execution_gates` in `.swarm/config.yaml`.

## Safety

- Shell commands matching `approval.require_for` (e.g. `dependency-install`, `migration`, `deploy`, `service-control`) are **blocked** unless you pass **`swarm task run --approve`** (sets `SWARM_APPROVE=1` for that run) or call tools with explicit `approved: true`.
- `git status` / `git diff` and configured **lint/typecheck/test** use `bypassApproval` so routine validation is not blocked.
- Bare `npm install` / `pnpm install` (lockfile sync) are **not** treated as new-dependency installs; `pnpm add`, `npm install <pkg>`, etc. are gated.
- Use `--plan-only` or `--dry-run` when you only want artifacts without git/validation commands.

## Layout

- `src/cli` — Commander CLI
- `src/core/queen` — classify → select repos → plan → delegate → supervise → report
- `src/core/agents` — agent registry metadata
- `src/tools` — shell, fs, git, gcloud, search, validation runners
- `skills/` — editable org, agent, and example repo skills
- `templates/` — `swarm skill add` templates

## Docs

- `docs/cli.md` — command reference
- `docs/architecture.md` — module map
- `docs/skills.md` — skill format and load order
- `docs/safety.md` — approval gates

## Test

```bash
npm test
```

## LLM integration (next step)

V1 produces **plans and briefs** deterministically. Swap in an LLM-backed planner/executor by implementing an adapter that consumes `plan.json` / `briefs/*.md` and drives your model of choice; keep the same `ExecutionReport` shape for continuity.
