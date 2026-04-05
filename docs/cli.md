# CLI reference

Global: run from the swarm master repo root (or set cwd accordingly).

| Command | Purpose |
|--------|---------|
| `swarm init` | Interactive `.swarm/` + `config.yaml` |
| `swarm init --yes` | Non-interactive defaults |
| `swarm repo add` | Register a repo (YAML under `.swarm/repos/`) |
| `swarm repo list` | List registered repos |
| `swarm repo edit [id]` | Open repo YAML in `$EDITOR` |
| `swarm task run` | Full queen run; requires `--prompt` |
| `swarm plan "<prompt>"` | Print `plan.json` shape to stdout |
| `swarm agents list` | Built-in agent types |
| `swarm skill add` | Copy template into `skills/` |
| `swarm skill validate` | Ensure configured skills exist and parse |
| `swarm doctor` | Check git/gcloud/rg and repo paths |
| `swarm status` | Org name, repo count, run folder count |

## Run folder (per `task run`)

Under `.swarm/runs/<uuid>/`: `plan.json` (includes `classification.intent`, `repoSelectionNotes`), `briefs/`, `APPROVAL.md`, `approval-manifest.json`, `context-bundle.md`, `execution-report.{md,json}`, `run-meta.json`.

## `swarm task run`

Options:

- `--prompt <text>` (required)
- `--repo <id...>` — limit routing to these registry ids
- `--plan-only` — skip git + validation commands
- `--dry-run` — skip executing shell (still writes artifacts)
- `--run-validations` — run `lint` / `typecheck` / `test` from repo configs
- `--max-parallel-agents <n>` — recorded in `run-meta.json` (V1 hint)
- `--approve` — set `SWARM_APPROVE=1` for this process so gated shell commands can run if invoked (planning never prompts)
