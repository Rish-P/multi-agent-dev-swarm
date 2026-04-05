# Safety and approval gates

## Planning vs execution

- **Planning** (generating `plan.json`, worker briefs, `context-bundle.md`, reports) is **always automatic** — no confirmation prompt. `approval.planning_auto_approve` defaults to `true` and documents this behavior.
- **Execution** (edits, installs, migrations, prod/service changes) is **not** auto-approved. Each run writes **`APPROVAL.md`** and embeds a checklist in **`execution-report.md`** / JSON.

Tune what appears in the manifest with:

```yaml
approval:
  planning_auto_approve: true
  execution_gates:
    code_changes: true
    new_dependencies: true
    schema_migrations: true
    service_high_risk: true
```

## Shell gates (`approval.require_for`)

Commands are classified into kinds such as `deploy`, `git-push`, `git-commit`, `migration`, **`dependency-install`**, `production-config`, `gcloud`, `destructive-fs`, **`service-control`**, and `shell`.

The shell adapter **blocks** matching commands unless:

- the command uses **`bypassApproval`** (read-only git, lint/typecheck/test), or
- the run is started with **`swarm task run --approve`** (sets **`SWARM_APPROVE=1`** for that process), or
- the tool passes **`approved: true`**.

`dependency-install` uses targeted patterns (e.g. `pnpm add`, `npm install <pkg>`, `pip install`, `cargo add`) — bare lockfile installs are **not** matched.

Legacy configs may list `dependency-upgrade`; it is normalized to **`dependency-install`** on load.

## Repo-level approval

Each repo YAML may include:

```yaml
approval:
  require_for:
    - migrations
    - production-config
```

Use `policy-validator` helpers when you extend automatic execution.

## Operational habits

- Read **`APPROVAL.md`** before handing briefs to an agent.
- Prefer `--plan-only` for large refactors.
- Run `swarm doctor` after changing machine paths or tooling.
