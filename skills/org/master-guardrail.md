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

## Escalation Rules
- Stop and ask when approval gates block deploy, migrations, or git push.
