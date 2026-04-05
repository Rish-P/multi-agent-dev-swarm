export type TaskIntent = "feature" | "bugfix" | "investigation" | "chore" | "docs" | "general";

export type TaskClassification = {
  tags: string[];
  crossRepo: boolean;
  riskHints: string[];
  intent: TaskIntent;
};

const BACKEND = [
  "api",
  "backend",
  "service",
  "server",
  "nestjs",
  "express",
  "graphql",
  "database",
  "sql",
  "migration",
  "webhook",
];
const FRONTEND = ["ui", "frontend", "react", "next", "dashboard", "component", "page", "css", "tailwind"];
const QA = ["test", "qa", "regression", "edge case", "coverage", "e2e"];
const INFRA = ["deploy", "terraform", "kubernetes", "gcp", "cloud run", "ci", "docker", "infra"];
const DOCS = ["doc", "readme", "adr", "runbook", "onboarding"];
const RELEASE = ["review", "release", "changelog", "pr ", "pull request"];
const RISKY = ["migration", "deploy", "production", "dependency", "upgrade", "schema", "secret", "rotate"];

const BUG = [
  "bug",
  "fix",
  "crash",
  "error",
  "regression",
  "failing",
  "failure",
  "stack trace",
  "stacktrace",
  "timeout",
  "502",
  "500",
  "exception",
  "broken",
  "not working",
  "doesn't work",
  "does not work",
  "investigate",
  "root cause",
  "repro",
  "reproduce",
];

const FEATURE = [
  "new feature",
  "feature",
  "add support",
  "implement",
  "introduce",
  "build out",
  "create a",
  "add a",
  "add an",
  "add api",
  "add endpoint",
  "user story",
];

const INVESTIGATION = ["why", "figure out", "what is causing", "diagnose", "triage", "where is", "trace"];

const CHORE = ["refactor", "cleanup", "lint", "format", "rename", "migrate to", "bump"];

function detectIntent(p: string): TaskIntent {
  if (DOCS.some((w) => p.includes(w)) && !BUG.some((x) => p.includes(x))) return "docs";
  if (INVESTIGATION.some((w) => p.includes(w))) return "investigation";
  if (BUG.some((w) => p.includes(w))) return "bugfix";
  if (FEATURE.some((w) => p.includes(w))) return "feature";
  if (CHORE.some((w) => p.includes(w))) return "chore";
  return "general";
}

export function classifyTaskPrompt(prompt: string): TaskClassification {
  const p = prompt.toLowerCase();
  const tags = new Set<string>();
  for (const w of BACKEND) if (p.includes(w)) tags.add("backend");
  for (const w of FRONTEND) if (p.includes(w)) tags.add("frontend");
  for (const w of QA) if (p.includes(w)) tags.add("qa");
  for (const w of INFRA) if (p.includes(w)) tags.add("infra");
  for (const w of DOCS) if (p.includes(w)) tags.add("docs");
  for (const w of RELEASE) if (p.includes(w)) tags.add("release");

  if (!tags.size) tags.add("general");

  const crossRepo =
    /\bacross\b/.test(p) ||
    (/\ball\b/.test(p) &&
      (/\bapps?\b/.test(p) || /\brepos?\b/.test(p) || /\bprojects?\b/.test(p) || /\bclient\b/.test(p))) ||
    (tags.has("backend") && tags.has("frontend"));

  const riskHints: string[] = [];
  for (const w of RISKY) if (p.includes(w)) riskHints.push(w);

  const intent = detectIntent(p);

  return { tags: [...tags], crossRepo, riskHints, intent };
}
