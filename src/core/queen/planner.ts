import type { ExecutionPlan, PlanStep } from "../../models/execution-plan.js";
import type { RepoConfig } from "../../models/repo-config.js";
import type { TaskClassification } from "./task-classifier.js";
import type { AgentType } from "../../models/agent-task.js";

function uniq<T>(xs: T[]): T[] {
  return [...new Set(xs)];
}

function agentsForClassification(c: TaskClassification, repos: RepoConfig[]): AgentType[] {
  const agents = new Set<AgentType>();
  if (c.tags.includes("backend") || repos.some((r) => r.kind === "backend" || r.kind === "fullstack"))
    agents.add("backend");
  if (c.tags.includes("frontend") || repos.some((r) => r.kind === "frontend" || r.kind === "fullstack"))
    agents.add("frontend");
  if (c.tags.includes("infra")) agents.add("infra");
  if (c.tags.includes("docs")) agents.add("docs");
  if (c.tags.includes("qa") || c.tags.includes("backend") || c.tags.includes("frontend")) agents.add("qa");
  agents.add("release");
  return [...agents];
}

function intentPreamble(intent: TaskClassification["intent"]): string | undefined {
  switch (intent) {
    case "bugfix":
      return "Intent: bugfix — prioritize repro steps, failing tests, logs, and cross-repo contract mismatches.";
    case "investigation":
      return "Intent: investigation — map symptoms to owning services/repos before proposing fixes.";
    case "feature":
      return "Intent: feature — clarify API/UI contracts and rollout order across impacted repos.";
    case "chore":
      return "Intent: chore/refactor — keep behavior stable; prefer incremental, test-backed changes.";
    case "docs":
      return "Intent: documentation — capture validation steps and operational impact.";
    default:
      return undefined;
  }
}

export function buildExecutionPlan(input: {
  prompt: string;
  classification: TaskClassification;
  selectedRepos: RepoConfig[];
  repoSelectionNotes?: string[];
}): ExecutionPlan {
  const { prompt, classification, selectedRepos, repoSelectionNotes = [] } = input;
  const ids = selectedRepos.map((r) => r.id);
  const agents = agentsForClassification(classification, selectedRepos);

  const steps: PlanStep[] = [];
  let i = 1;

  const push = (title: string, detail: string, suggested: AgentType[], repoSubset?: string[]) => {
    const id = `step-${i++}`;
    steps.push({
      id,
      title,
      detail,
      repos: repoSubset?.length ? repoSubset : ids,
      suggestedAgents: suggested,
    });
  };

  push(
    "Understand current contracts and boundaries",
    "Read impacted modules, existing patterns, and integration surfaces before editing.",
    uniq([...(agents.includes("backend") ? (["backend"] as AgentType[]) : []), ...(agents.includes("frontend") ? (["frontend"] as AgentType[]) : [])]),
  );

  if (classification.crossRepo || ids.length > 1) {
    push(
      "Align cross-repo interfaces",
      "Update shared contracts/types first when needed; verify consumers and producers agree.",
      ["backend", "frontend", "qa"],
    );
  }

  if (agents.includes("backend") && selectedRepos.some((r) => r.kind === "backend" || r.kind === "fullstack")) {
    push(
      "Implement backend changes",
      "Controllers thin, services own logic, preserve idempotency and validation conventions.",
      ["backend"],
      selectedRepos.filter((r) => r.kind === "backend" || r.kind === "fullstack").map((r) => r.id),
    );
  }

  if (agents.includes("frontend") && selectedRepos.some((r) => r.kind === "frontend" || r.kind === "fullstack")) {
    push(
      "Implement frontend changes",
      "Match existing UI/data-fetch patterns; handle loading/error/empty states.",
      ["frontend"],
      selectedRepos.filter((r) => r.kind === "frontend" || r.kind === "fullstack").map((r) => r.id),
    );
  }

  if (agents.includes("qa")) {
    push(
      "Expand/adjust tests and edge cases",
      "Add regression coverage for changed behavior and cross-boundary assumptions.",
      ["qa"],
    );
  }

  if (agents.includes("infra")) {
    push(
      "Infra / rollout considerations",
      "Validate blast radius; avoid deploy without explicit approval when configured.",
      ["infra"],
    );
  }

  push(
    "Final review pass",
    "Check diffs vs prompt, operational summary, and remaining risks.",
    ["release"],
  );

  const notes: string[] = [];
  const pre = intentPreamble(classification.intent);
  if (pre) notes.push(pre);
  if (repoSelectionNotes.length) notes.push(...repoSelectionNotes);
  if (classification.riskHints.length) {
    notes.push(`Risk hints from prompt: ${classification.riskHints.join(", ")}`);
  }
  if (!selectedRepos.length) {
    notes.push("No repos matched registry; register repos or pass --repo filters.");
  }

  return {
    objective: prompt,
    interpretedObjective: prompt.trim(),
    selectedRepoIds: ids,
    classification: {
      tags: classification.tags,
      crossRepo: classification.crossRepo,
      riskHints: classification.riskHints,
      intent: classification.intent,
    },
    repoSelectionNotes: repoSelectionNotes.length ? repoSelectionNotes : undefined,
    steps,
    notes,
  };
}
