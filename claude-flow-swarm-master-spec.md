# Agentic Swarm Master Repo Spec for Cursor

## Goal
Build a **master orchestration repo** that acts like a **queen agent** controlling a swarm of specialized worker agents across multiple local repositories in the same organization.

This system should let me:
- register multiple project repos through a CLI
- attach rich metadata and conventions to each repo
- give one high-level prompt to the queen agent
- have the queen decompose the work into sub-tasks
- route work to specialized agents like backend, frontend, QA, testing, infra, docs, release, etc.
- support work on one repo or coordinated changes across multiple repos
- use local filesystem access plus tools like **git**, **gcloud**, shell, tests, linters, and repo-specific commands
- enforce **master-level guardrails and skills** that propagate into all worker agents
- keep output high-signal, low-verbosity, and operationally safe

The repo should be designed for **multi-project engineering execution**, not just chat. It should be able to plan, edit code, run commands, validate work, and produce a final execution summary.

---

## Core Product Shape

The repo should be a **CLI-first orchestration framework**.

### High-level flow
1. User installs the master repo.
2. User runs a CLI setup wizard.
3. User registers project repos with names, paths, stack, commands, architectural notes, and ownership hints.
4. User optionally registers org-level skills and agent-specific skills.
5. User gives a task prompt to the queen agent.
6. Queen agent:
   - understands which repos are relevant
   - loads org context, repo context, and skills
   - breaks task into steps
   - spins up worker agents with constrained scopes
   - supervises edits, test runs, git diffs, and validations
   - asks for approval where needed
   - returns a clean final summary with touched repos, files, commands run, risks, and next steps

---

## Primary Design Principles

- **CLI-first** and local-dev friendly
- **Repo-aware** and **org-aware**
- **Task decomposition first**, execution second
- **Guardrails at the queen level**, inherited by workers
- **Agent specialization with strict scopes**
- **Deterministic logging and traceability**
- **Safe by default** for destructive actions
- **Minimal verbosity**, maximum clarity
- **Easy to extend** with new tools, agents, skills, and repo definitions

---

## Required Features

### 1. Multi-repo registry
Need a registry where the user can define all repos the queen can access.

For each project, store:
- project id
- human name
- local path
- type (`backend`, `frontend`, `mobile`, `infra`, `shared-lib`, `fullstack`, etc.)
- primary language(s)
- framework(s)
- package manager
- test commands
- lint/typecheck/build commands
- service architecture notes
- domain context
- repo-specific coding conventions
- integration dependencies on other repos
- deployment target(s)
- cloud/project identifiers if relevant
- whether repo edits require approval

### 2. Queen orchestration engine
The queen agent should:
- classify the user task
- identify the impacted repos
- choose agent types needed
- create a task graph / dependency graph
- delegate steps in sequence or parallel
- merge findings from workers
- validate final state before completion

### 3. Worker agent system
Need specialized worker agents such as:
- backend agent
- frontend agent
- QA/test agent
- infra/devops agent
- docs agent
- bug triage agent
- refactor agent
- release/reviewer agent

Each agent should receive:
- the narrowed task
- allowed repos and directories
- inherited org-level skill
- inherited queen constraints
- agent-specific skill
- expected output format
- validation rules

### 4. Skill system
Need a loadable **skill system** for:
- org-wide behavior
- agent-specific behavior
- optional repo-specific behavior

Skills should be markdown or yaml backed, human-editable, and composable.

### 5. CLI
Need commands like:
- `swarm init`
- `swarm repo add`
- `swarm repo list`
- `swarm repo edit`
- `swarm task run`
- `swarm plan`
- `swarm agents list`
- `swarm skill add`
- `swarm skill validate`
- `swarm doctor`
- `swarm status`

### 6. Execution + validation
The framework should be able to:
- inspect repo structure
- read key files
- edit code
- run repo-specific commands
- run tests/lint/typecheck/build
- inspect git diff
- create structured execution reports
- optionally open PR-ready summaries

### 7. Tool access
System should support tools/adapters for:
- shell
- filesystem
- git
- gcloud
- testing commands
- package manager commands
- search/ripgrep
- optional GitHub/GitLab integration later

### 8. Approval gates
Need configurable approval gates for:
- destructive file operations
- schema migrations
- dependency upgrades
- infra changes
- production-affecting configs
- `gcloud` deploy actions
- git commit/push

---

## Suggested Repo Structure

```text
swarm-master/
  README.md
  package.json
  pyproject.toml                 # choose either TS or Python as primary; TS preferred for CLI ergonomics
  src/
    cli/
      index.ts
      commands/
        init.ts
        repo-add.ts
        repo-list.ts
        repo-edit.ts
        task-run.ts
        plan.ts
        skill-add.ts
        doctor.ts
    core/
      queen/
        queen-orchestrator.ts
        task-classifier.ts
        repo-selector.ts
        planner.ts
        delegation-engine.ts
        approval-gates.ts
        execution-supervisor.ts
        final-summarizer.ts
      agents/
        base-agent.ts
        backend-agent.ts
        frontend-agent.ts
        qa-agent.ts
        infra-agent.ts
        docs-agent.ts
        release-agent.ts
      context/
        org-context-loader.ts
        repo-context-loader.ts
        skill-loader.ts
        prompt-builder.ts
      tools/
        shell-tool.ts
        fs-tool.ts
        git-tool.ts
        gcloud-tool.ts
        test-tool.ts
        search-tool.ts
      validation/
        diff-validator.ts
        command-validator.ts
        test-validator.ts
        policy-validator.ts
      registry/
        repo-registry.ts
        skill-registry.ts
        config-store.ts
      models/
        repo-config.ts
        agent-task.ts
        execution-plan.ts
        execution-report.ts
        skill.ts
      utils/
        logger.ts
        path.ts
        json.ts
        errors.ts
  skills/
    org/
      master-guardrail.md
    agents/
      backend.md
      frontend.md
      qa.md
      infra.md
      docs.md
      release.md
    repos/
      example-backend.md
      example-frontend.md
  templates/
    repo-config.template.yaml
    org-skill.template.md
    backend-skill.template.md
    frontend-skill.template.md
    qa-skill.template.md
    task-brief.template.md
    execution-report.template.md
  .swarm/
    config.yaml
    repos/
    runs/
    cache/
    logs/
  docs/
    architecture.md
    cli.md
    skills.md
    safety.md
    examples.md
```

---

## Recommended Tech Stack

Use **TypeScript + Node.js** for the first version.

Reasoning:
- strong CLI ecosystem
- easy JSON/YAML/config handling
- good concurrency primitives for orchestration
- easy adapters for shell, git, and tool wrappers
- good developer experience for local automation frameworks

### Suggested libs
- CLI: `commander` or `yargs`
- prompts: `inquirer` or `prompts`
- validation: `zod`
- yaml: `yaml`
- terminal UI/logging: `chalk`, `ora`, maybe `pino`
- filesystem: `fs/promises`
- process execution: `execa`
- templating: `handlebars` or lightweight internal formatter
- testing: `vitest`

Keep the orchestration internals modular so an LLM adapter can be swapped later.

---

## Data Model Expectations

### Repo config shape
Use a YAML config per repo, plus a merged registry.

Example:

```yaml
id: payments-api
name: Payments API
path: /Users/me/work/org/payments-api
kind: backend
languages:
  - typescript
frameworks:
  - nestjs
package_manager: pnpm
commands:
  install: pnpm install
  dev: pnpm dev
  lint: pnpm lint
  typecheck: pnpm typecheck
  test: pnpm test
  build: pnpm build
entrypoints:
  - src/main.ts
  - src/app.module.ts
domain:
  summary: Handles payment orchestration, account linking, transfer lifecycles, and webhook ingestion.
  entities:
    - payment_intent
    - transfer
    - connected_account
    - payout
architecture:
  style: modular monolith
  patterns:
    - controller-service-repository
    - dto-driven validation
    - domain modules with explicit interfaces
conventions:
  api_style:
    - keep controllers thin
    - business logic only in services
    - validation via DTOs and pipes
    - avoid fat helpers
  coding_style:
    - prefer explicit types
    - clear naming over abstraction
    - low verbosity in service code
integrations:
  depends_on:
    - web-dashboard
    - shared-types
  external:
    - stripe
    - sendgrid
    - gcp-pubsub
deployment:
  environment: gcp
  targets:
    - cloud-run
approval:
  require_for:
    - migrations
    - dependency-upgrades
    - production-config
notes:
  - Webhooks are latency-sensitive.
  - Be careful with idempotency.
```

---

## Queen Agent Responsibilities

The queen agent is the brain.

### Queen must do these in order
1. Read the user prompt.
2. Map prompt to one or more repos.
3. Load:
   - org-level guardrail skill
   - impacted repo configs
   - repo-specific skill files if any
   - agent-specific skill files
4. Build a task plan.
5. Decide which agents are needed.
6. Create scoped briefs for each worker.
7. Execute workers with isolated context windows where possible.
8. Gather outputs and diffs.
9. Run verification.
10. Return a final execution summary.

### Queen output should always include
- interpreted objective
- selected repos
- task breakdown
- delegated agents
- files changed
- commands run
- validations passed/failed
- open concerns
- exact next actions if blocked

---

## Worker Agent Responsibilities

### Backend agent
Use for APIs, services, jobs, data access, architecture-sensitive backend changes.

#### Expectations
- understand module boundaries before editing
- trace data flow end-to-end
- follow user-defined architecture patterns strictly
- keep services clear, not over-abstracted
- avoid introducing magic or hidden coupling
- be concise in API and service implementation
- prefer explicit contracts and validations
- think hard before touching schema or shared types

### Frontend agent
Use for UI, UX flows, client state, forms, data fetching, and component architecture.

#### Expectations
- preserve current design system and component conventions
- prefer readable composition over clever abstraction
- align to app routing/data-fetching patterns already present
- keep accessibility and loading/error states in mind
- avoid UI regressions and duplicated patterns

### QA agent
Use for test design, edge case review, regression coverage, and validation.

#### Expectations
- be nitpicky and skeptical
- search for hidden breakage
- design comprehensive happy path + edge case coverage
- verify contracts across repo boundaries
- call out risky assumptions
- propose missing test cases even if implementation is correct

### Infra agent
Use for deployment, CI/CD, cloud config, env handling, secrets shape, infra safety.

#### Expectations
- be conservative
- validate blast radius
- prefer reversible changes
- never deploy without explicit approval when configured
- understand service-to-service implications
- inspect environment-specific behavior carefully

### Docs agent
Use for docs, runbooks, ADRs, onboarding, and PR summaries.

#### Expectations
- keep documentation practical
- avoid fluff
- explain what changed, why, how to validate, and risks

### Release/reviewer agent
Use for final pass.

#### Expectations
- inspect diffs for correctness and style
- check whether work actually satisfies the prompt
- reject incomplete execution
- ensure summary is crisp and operationally useful

---

## Skill System Design

Skills should be loadable markdown documents with structured sections.

Each skill file should support these sections:
- purpose
- core rules
- coding preferences
- anti-patterns
- validation checklist
- output style
- escalation rules

### Load order
1. org-level master skill
2. repo-specific skill
3. agent-specific skill
4. task-specific instructions from user prompt

### Conflict priority
- direct user prompt wins, unless unsafe
- org-level guardrail overrides agent shortcuts
- repo-specific conventions override generic agent preferences for that repo

---

## Example Org-Level Skill

```md
# Master Guardrail Skill

## Purpose
Standardize behavior across all agents in this swarm.

## Core Rules
- Do not make assumptions about architecture before reading relevant files.
- Prefer modifying existing patterns over inventing new ones.
- Keep outputs concise, structured, and operational.
- Do not touch unrelated files.
- For risky changes, surface risk before execution.
- Always run the narrowest useful validation first, then broader validation if needed.
- Never claim something is fixed unless validation actually passed.
- For cross-repo work, verify interfaces at every boundary.

## Coding Preferences
- Favor clarity over cleverness.
- Favor explicit contracts over implicit behavior.
- Avoid unnecessary abstraction.
- Minimize blast radius.

## Anti-Patterns
- speculative refactors
- broad renames without need
- changing style conventions mid-file
- adding dependencies without justification
- skipping tests when behavior changed

## Validation Checklist
- Does the change satisfy the user request?
- Are edits limited to relevant files?
- Are commands/tests documented?
- Are risks and follow-ups called out?

## Output Style
- Be high signal.
- Use short sections.
- No long essays.
```

---

## Example Agent Skills

### Backend skill

```md
# Backend Agent Skill

## Purpose
Implement backend changes carefully within existing service boundaries.

## Core Rules
- Read modules, DTOs, services, repositories, and tests before coding.
- Keep controllers thin.
- Put business logic in explicit service layers.
- Preserve transaction and idempotency behavior.
- Be precise with types and validation.

## Coding Preferences
- low verbosity
- high clarity
- explicit naming
- predictable service APIs
- granular functions only where useful

## Anti-Patterns
- giant utility files
- hidden side effects
- mixing transport logic with domain logic
- architecture drift

## Validation Checklist
- API contracts preserved or explicitly updated
- tests cover happy path + failure path
- logging/errors remain meaningful
- no accidental cross-module leakage
```

### Frontend skill

```md
# Frontend Agent Skill

## Purpose
Implement UI features in line with existing app patterns and UX conventions.

## Core Rules
- Inspect existing components/pages before creating new patterns.
- Keep state ownership clear.
- Respect design primitives already in the codebase.
- Handle loading, empty, and error states.
- Preserve accessibility where applicable.

## Coding Preferences
- readable components
- clear props
- minimal duplication
- stable data fetching boundaries

## Anti-Patterns
- overusing global state
- deeply nested unreadable JSX
- inconsistent spacing/layout APIs
- fetching logic scattered everywhere
```

### QA skill

```md
# QA Agent Skill

## Purpose
Act as a skeptical reviewer focused on correctness and regression risk.

## Core Rules
- Assume hidden breakage is possible.
- Think in edge cases first.
- Review interfaces, not just implementation.
- Push for comprehensive coverage where behavior changed.

## Validation Checklist
- happy path tested
- bad input tested
- empty state tested
- permission/auth behavior tested if relevant
- integration boundaries checked
- likely regressions called out
```

---

## CLI UX Expectations

### `swarm init`
Interactive setup should:
- create `.swarm/`
- initialize master config
- ask for default org-level skill path
- ask whether to enable git/gcloud tools
- ask whether to create starter agent skills

### `swarm repo add`
Interactive prompts should collect:
- repo name
- path
- kind
- languages/frameworks
- commands
- architecture notes
- repo description
- dependencies
- approval rules

### `swarm task run`
Should support:
- freeform prompt
- optional repo filter
- optional `--plan-only`
- optional `--require-approval`
- optional `--max-parallel-agents`
- optional `--dry-run`

Example:

```bash
swarm task run \
  --prompt "Add invoice status timeline support across API and dashboard, then add regression tests" \
  --max-parallel-agents 4
```

### `swarm plan`
Should return a readable execution plan without making changes.

---

## How Repo Context Should Be Written

Repo descriptions matter a lot. Make them rich enough for the queen to route work correctly.

### Weak repo description
```md
Backend API repo for payments.
```

### Better repo description
```md
NestJS backend handling payment orchestration, Stripe webhooks, internal transfer state transitions, connected accounts, and payout workflows. Modular monolith. Controllers should stay thin, service layer owns business logic, repositories own persistence. Be careful with idempotency, webhook retries, and status transitions because downstream dashboard and worker jobs depend on them.
```

### Weak frontend description
```md
Frontend dashboard.
```

### Better frontend description
```md
Next.js operations dashboard used by internal support and finance teams. App relies on server-driven data for detail pages and query-param driven filtering for list views. Shared UI primitives live under `components/ui`. Prefer existing table and drawer patterns. Avoid introducing new data fetching abstractions unless current patterns clearly fail.
```

---

## Template: Repo Description Augmentation Guide

Use this template when defining repos for better agent routing.

```md
# Repo Context Template

## What this repo is
[1-3 sentences on business/domain responsibility]

## Main stack
- Language:
- Framework:
- Package manager:
- Runtime:

## Architectural style
- e.g. modular monolith, service-oriented, monorepo package, SPA, SSR frontend

## Important directories
- `src/modules/...`
- `src/components/...`
- `infra/...`

## How code should usually be written here
- controllers thin?
- hooks style?
- service boundaries?
- component conventions?
- testing conventions?

## Risky areas
- auth
- billing
- migrations
- webhooks
- caching
- concurrency
- infra deploys

## Known integrations
- Stripe
- GCP
- Pub/Sub
- Auth provider
- internal shared library

## Validation commands
- lint:
- typecheck:
- test:
- build:

## Notes for agents
- anything subtle that a generic agent would miss
```

---

## Planning Logic Expectations

Queen should perform planning roughly like this:

### Example user prompt
> Add a new "camera health summary" feature that exposes backend API data, renders a dashboard card on the web app, and adds tests for failure cases.

### Expected reasoning shape
1. Detect this is cross-repo work.
2. Identify likely repos:
   - backend API repo
   - frontend dashboard repo
   - maybe shared types repo
3. Build plan:
   - inspect existing camera health APIs/types
   - design/extend API contract
   - update frontend card and query usage
   - add backend tests
   - add frontend tests if available
   - run validations
4. Assign:
   - backend agent for API/types
   - frontend agent for UI
   - QA agent for regression and edge cases
   - reviewer agent for final pass

The implementation should make this kind of planning explicit and inspectable.

---

## Execution Report Shape

Each run should generate a structured report.

```md
# Execution Report

## Objective
[clean rewrite of user task]

## Repos Touched
- backend-api
- web-dashboard

## Agents Used
- backend-agent
- frontend-agent
- qa-agent
- release-agent

## Plan
1. ...
2. ...
3. ...

## Files Changed
- backend-api/src/modules/camera/camera.controller.ts
- backend-api/src/modules/camera/camera.service.ts
- web-dashboard/src/components/camera-health-card.tsx

## Commands Run
- pnpm lint
- pnpm test -- camera
- pnpm typecheck

## Validation Results
- backend tests: passed
- frontend typecheck: passed
- e2e: not run

## Risks / Notes
- API response shape changed; downstream mobile app may need sync.
- No migration required.

## Next Steps
- confirm whether mobile client also needs this card summary
```

---

## Safety / Guardrail Rules

The system must never silently do the following without explicit approval when configured:
- run deploy commands
- push to remote git
- delete branches
- perform schema migrations
- rotate secrets
- change infra in production
- run wide destructive codemods

For risky actions, queen should emit:
- action requested
- reason
- impacted repos/environments
- approval needed

---

## Suggested Internal Interfaces

### Queen orchestration pseudocode

```ts
async function runQueenTask(input: TaskInput): Promise<ExecutionReport> {
  const orgSkill = await loadOrgSkill();
  const repoContexts = await resolveRelevantRepos(input.prompt, input.repoFilter);
  const taskPlan = await buildExecutionPlan({ input, orgSkill, repoContexts });

  const workerTasks = await createWorkerTasks(taskPlan, repoContexts);
  const workerResults = await executeWorkerTasks(workerTasks, {
    inheritSkills: true,
    approvalMode: input.approvalMode,
  });

  const validation = await runFinalValidation(workerResults, repoContexts);
  return buildExecutionReport({ input, taskPlan, workerResults, validation });
}
```

### Worker task shape

```ts
type WorkerTask = {
  agentType: 'backend' | 'frontend' | 'qa' | 'infra' | 'docs' | 'release';
  objective: string;
  repos: string[];
  allowedPaths: string[];
  inheritedSkills: string[];
  constraints: string[];
  validationCommands?: string[];
  dependencies?: string[];
};
```

---

## Example Master Config

```yaml
version: 1
org_name: my-org
skills:
  org:
    - skills/org/master-guardrail.md
  agents:
    backend: skills/agents/backend.md
    frontend: skills/agents/frontend.md
    qa: skills/agents/qa.md
    infra: skills/agents/infra.md
    docs: skills/agents/docs.md
    release: skills/agents/release.md
tools:
  shell: true
  git: true
  gcloud: true
approval:
  require_for:
    - deploy
    - git-push
    - migration
    - dependency-upgrade
execution:
  max_parallel_agents: 4
  default_plan_only: false
  write_execution_reports: true
```

---

## Example User Flows

### Flow 1: Single repo backend change
```bash
swarm task run --prompt "In payments-api, add a new endpoint to return payout eligibility reasons and include tests."
```

Expected:
- queen selects only `payments-api`
- backend agent handles implementation
- QA agent verifies tests and edge cases
- release agent reviews summary

### Flow 2: Cross repo feature
```bash
swarm task run --prompt "Add broker ACH verification status across backend, dashboard, and shared types. Make sure list and detail views both work."
```

Expected:
- queen selects `backend`, `frontend`, `shared-types`
- plans interface changes first
- coordinates implementation order
- validates all changed repos

### Flow 3: Plan-only safety pass
```bash
swarm task run --prompt "Refactor auth token refresh flow across all client apps" --plan-only
```

Expected:
- no edits
- outputs impacted repos, risks, recommended sequence, and validation strategy

---

## What Good Agent Prompts Should Look Like Internally

### Example backend worker brief
```md
You are the backend agent.

Objective:
Add payout eligibility reasons endpoint in the payments-api repo.

Relevant repo context:
- NestJS modular monolith
- thin controllers
- service-layer business logic
- DTO validation
- idempotency-sensitive payout flows

Constraints:
- Do not touch unrelated payout workflows.
- Preserve current response contracts unless explicitly extending them.
- Add tests for happy path and failure path.

Validation:
- pnpm test -- payout
- pnpm lint
- pnpm typecheck

Output:
- summary of intended changes
- files changed
- commands run
- concerns if blocked
```

### Example QA worker brief
```md
You are the QA agent.

Objective:
Review backend and frontend changes for payout eligibility reasons feature.

Behavior:
- be skeptical
- search for missing coverage
- identify contract mismatch risk across repos
- propose missing test cases

Focus areas:
- empty state
- invalid payout state
- permission restrictions
- stale frontend assumptions
```

---

## Non-Negotiables for the Implementation

- Clear modular architecture
- Real CLI, not just scripts
- Config-driven repo registration
- Human-editable skill files
- Queen-level planning and delegation
- Worker-level scoped execution
- Tool adapters for shell/git/gcloud
- Validation and approval gates
- Execution reports and logs
- Easy to add more agents later

---

## Nice-to-Haves After V1

- GitHub PR generation
- Git diff summarization with comments
- persistent memory of repo exploration
- smarter repo auto-detection from prompt history
- cost/latency tracking per run
- terminal dashboard / TUI
- remote runner mode
- reusable plan cache
- org graph view of repo dependencies

---

## Deliverable Expectations for Cursor

Build the repository scaffold and core implementation for V1.

### Cursor should do the following
1. Create the repo structure.
2. Choose TypeScript as the main stack unless there is a strong reason otherwise.
3. Implement the CLI skeleton.
4. Implement config and repo registry handling.
5. Implement skill loading.
6. Implement queen planning and worker delegation interfaces.
7. Implement tool wrappers for shell, git, and gcloud.
8. Implement execution report generation.
9. Add example configs and skill templates.
10. Add docs so this is usable immediately.

### Important implementation style
- high granularity
- low verbosity
- clear interfaces
- strong typing
- avoid fake abstractions
- prefer practical working code over theoretical framework fluff

---

## Final Instruction to Cursor

Use this document as the source spec to scaffold and implement a production-leaning V1 of the swarm master repo.

Do not over-index on fancy agent theory.
Build the actual developer tool.
Start with the core architecture, CLI, configs, skills, orchestration interfaces, and execution/reporting path.
Favor code that is extendable, readable, and operational.

