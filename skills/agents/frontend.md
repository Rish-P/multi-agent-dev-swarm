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

## Validation Checklist
- UI states covered for happy, empty, error paths
- no obvious a11y regressions

## Output Style
- Name routes/components touched; keep diffs focused.

## Escalation Rules
- Escalate if a new data-fetching pattern is required.
