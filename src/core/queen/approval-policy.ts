import type { ExecutionPlan } from "../../models/execution-plan.js";
import type { MasterConfig } from "../../registry/config-store.js";
import type { TaskClassification } from "./task-classifier.js";

export type ExecutionApprovalCategory =
  | "code-changes"
  | "new-dependencies"
  | "schema-migrations"
  | "service-high-risk";

export type ApprovalManifestItem = {
  category: ExecutionApprovalCategory;
  summary: string;
  /** When false, org policy documents the area but does not treat it as a hard gate in manifests. */
  requiresHumanApproval: boolean;
};

export type ApprovalManifest = {
  /** Planning artifacts (plan, briefs, reports) are always produced without a confirmation prompt. */
  planningAutoApproved: true;
  items: ApprovalManifestItem[];
};

const DEP_PROMPT = [
  "dependency",
  "dependencies",
  "package",
  "library",
  "npm",
  "pnpm",
  "yarn",
  "pip install",
  "cargo add",
  "gem ",
  "composer",
  "upgrade ",
  "bump ",
  "version bump",
];

const SCHEMA_PROMPT = [
  "schema",
  "migration",
  "migrations",
  "prisma",
  "typeorm",
  "flyway",
  "liquibase",
  "alembic",
  "ddl",
  "sql table",
  "alter table",
];

const SERVICE_PROMPT = [
  "deploy",
  "production",
  "prod",
  "rollout",
  "restart service",
  "kubernetes",
  "k8s",
  "gcp",
  "cloud run",
  "terraform",
  "pulumi",
  "iam",
  "firewall",
  "vpc",
  "scale ",
  "scaling",
  "traffic shift",
  "canary",
];

function planImpliesCodeChanges(plan: ExecutionPlan): boolean {
  return plan.steps.some((s) => /implement|expand\/adjust|align cross-repo/i.test(s.title));
}

function promptImpliesCodeChanges(prompt: string, c: TaskClassification): boolean {
  const p = prompt.toLowerCase();
  if (c.intent === "feature" || c.intent === "bugfix" || c.intent === "chore") return true;
  if (c.intent === "investigation") {
    return /\bfix\b|\bchange\b|\bupdate\b|\bpatch\b|\bimplement\b/.test(p);
  }
  if (c.tags.includes("backend") || c.tags.includes("frontend")) {
    return true;
  }
  return /\bimplement\b|\badd\b|\bchange\b|\bupdate\b|\bfix\b/.test(p);
}

function matchesAny(pLower: string, needles: string[]): boolean {
  return needles.some((n) => pLower.includes(n));
}

export function buildApprovalManifest(
  prompt: string,
  classification: TaskClassification,
  plan: ExecutionPlan,
  cfg: MasterConfig,
): ApprovalManifest {
  const gates = cfg.approval.execution_gates;
  const p = prompt.toLowerCase();
  const items: ApprovalManifestItem[] = [];

  const code =
    gates.code_changes &&
    (planImpliesCodeChanges(plan) || promptImpliesCodeChanges(prompt, classification));
  if (code) {
    items.push({
      category: "code-changes",
      summary:
        "Source edits are expected in one or more repos. Obtain explicit human approval before applying patches or letting an agent write files.",
      requiresHumanApproval: true,
    });
  }

  const deps =
    gates.new_dependencies &&
    (matchesAny(p, DEP_PROMPT) ||
      classification.riskHints.some((h) => h.includes("depend") || h.includes("upgrade")));
  if (deps) {
    items.push({
      category: "new-dependencies",
      summary:
        "Prompt or risk hints suggest dependency changes. Approve package additions/upgrades and lockfile updates before running install/add commands.",
      requiresHumanApproval: true,
    });
  }

  const schema =
    gates.schema_migrations &&
    (matchesAny(p, SCHEMA_PROMPT) ||
      classification.riskHints.some((h) => h.includes("migration") || h.includes("schema")));
  if (schema) {
    items.push({
      category: "schema-migrations",
      summary:
        "Schema or migration work may be required. Approve DDL/migration plans, backups, and rollout order before execution.",
      requiresHumanApproval: true,
    });
  }

  const svc =
    gates.service_high_risk &&
    (matchesAny(p, SERVICE_PROMPT) ||
      classification.tags.includes("infra") ||
      classification.riskHints.some((h) => h.includes("deploy") || h.includes("production")));
  if (svc) {
    items.push({
      category: "service-high-risk",
      summary:
        "Infra/service-impacting work detected. Approve blast radius, environments, and rollback before kubectl/terraform/gcloud or production config changes.",
      requiresHumanApproval: true,
    });
  }

  return { planningAutoApproved: true, items };
}

export function formatApprovalManifestMd(manifest: ApprovalManifest, repos: string[]): string {
  const lines: string[] = [];
  lines.push("# Execution approval checklist");
  lines.push("");
  lines.push("## Planning");
  lines.push(
    "- **Auto-approved**: generating `plan.json`, worker briefs, and reports does not require confirmation.",
  );
  lines.push("");
  lines.push("## Repos in scope (rough plan)");
  lines.push(repos.length ? repos.map((r) => `- ${r}`).join("\n") : "- _(none — register repos or refine prompt)_");
  lines.push("");
  lines.push("## Before any execution");
  if (!manifest.items.length) {
    lines.push("- No high-risk execution gates inferred from prompt/plan. Still follow org review practices.");
  } else {
    for (const it of manifest.items) {
      lines.push(`- **${it.category}** (human approval required)`);
      lines.push(`  - ${it.summary}`);
    }
  }
  lines.push("");
  lines.push("## Shell / automation");
  lines.push(
    "- Commands matching master `approval.require_for` (e.g. `dependency-install`, `migration`, `deploy`) are blocked unless `swarm task run --approve` passes explicit approval for that run.",
  );
  lines.push("");
  return lines.join("\n");
}

export function formatApprovalBriefForWorkers(manifest: ApprovalManifest): string {
  if (!manifest.items.length) {
    return [
      "## Human approval before execution",
      "- No specific execution gates were inferred; still get review before substantive edits.",
      "",
    ].join("\n");
  }
  const lines: string[] = ["## Human approval before execution", ""];
  for (const it of manifest.items) {
    lines.push(`- **${it.category}**: ${it.summary}`);
  }
  lines.push("");
  lines.push("Planning artifacts are already produced; do not skip human sign-off on the categories above.");
  lines.push("");
  return lines.join("\n");
}
