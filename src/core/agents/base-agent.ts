import type { AgentDescriptor } from "../../models/agent-task.js";

export const AGENT_REGISTRY: AgentDescriptor[] = [
  {
    type: "backend",
    label: "Backend",
    description: "APIs, services, jobs, persistence, backend architecture.",
    defaultSkillKey: "backend",
  },
  {
    type: "frontend",
    label: "Frontend",
    description: "UI, routing, client state, accessibility, design system alignment.",
    defaultSkillKey: "frontend",
  },
  {
    type: "qa",
    label: "QA / Test",
    description: "Test design, regression risk, edge cases, cross-repo contracts.",
    defaultSkillKey: "qa",
  },
  {
    type: "infra",
    label: "Infra",
    description: "Deploy, CI/CD, cloud config, blast radius, reversible changes.",
    defaultSkillKey: "infra",
  },
  {
    type: "docs",
    label: "Docs",
    description: "Runbooks, ADRs, onboarding, practical documentation.",
    defaultSkillKey: "docs",
  },
  {
    type: "release",
    label: "Release / Review",
    description: "Final diff review, prompt satisfaction, crisp operational summary.",
    defaultSkillKey: "release",
  },
  {
    type: "refactor",
    label: "Refactor",
    description: "Structural improvements with minimal behavior change.",
    defaultSkillKey: "backend",
  },
  {
    type: "triage",
    label: "Triage",
    description: "Bug isolation, repro steps, scope narrowing.",
    defaultSkillKey: "qa",
  },
];
