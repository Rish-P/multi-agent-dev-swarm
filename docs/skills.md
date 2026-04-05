# Skills

Skills are markdown files with `##` sections. Parsed section titles (case-insensitive):

- Purpose → `purpose`
- Core Rules → `coreRules`
- Coding Preferences → `codingPreferences`
- Anti-Patterns → `antiPatterns`
- Validation Checklist → `validationChecklist`
- Output Style → `outputStyle`
- Escalation Rules → `escalationRules`

## Load order (for briefs)

1. Org skills (`config.skills.org[]`)
2. Repo skill (`repo.skill_path`) when present
3. Agent skill (`config.skills.agents[agentType]`)
4. Task text from the user prompt (embedded in queen output / briefs)

## Conflict priority

1. User prompt wins unless unsafe (approval gates still apply).
2. Org guardrails override agent shortcuts in composed briefs (org content is listed first).
3. Repo skills override generic assumptions for that repo via explicit context blocks.

Use `swarm skill validate` after editing paths in `config.yaml`.
