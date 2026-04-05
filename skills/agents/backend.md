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

## Output Style
- Short bullets; name files and commands explicitly.

## Escalation Rules
- Escalate before schema migrations or dependency upgrades without approval.
