import type { ExecutionPlan } from "../../models/execution-plan.js";
import type { ExecutionReport, ApprovalChecklistItem } from "../../models/execution-report.js";
import type { WorkerTask } from "../../models/agent-task.js";
import type { CommandRunResult } from "../../models/execution-report.js";

export function buildExecutionReport(input: {
  runId: string;
  plan: ExecutionPlan;
  tasks: WorkerTask[];
  commandResults: CommandRunResult[];
  supervisorNotes: string[];
  filesChanged: string[];
  blocked?: boolean;
  blockReason?: string;
  planningAutoApproved?: boolean;
  approvalChecklist?: ApprovalChecklistItem[];
}): ExecutionReport {
  const agentsUsed = [...new Set(input.tasks.map((t) => t.agentType))];
  const validations = input.commandResults.map((r) => {
    if (r.skipped) return { label: r.command, status: "skipped", detail: r.reason };
    if (r.exitCode === 0) return { label: r.command, status: "passed" };
    if (r.exitCode === null) return { label: r.command, status: "unknown", detail: r.reason };
    return { label: r.command, status: "failed", detail: `exit ${r.exitCode}` };
  });

  const checklist = input.approvalChecklist?.map((x) => ({
    category: x.category,
    summary: x.summary,
    requiresHumanApproval: x.requiresHumanApproval,
  }));

  return {
    runId: input.runId,
    objective: input.plan.objective,
    interpretedObjective: input.plan.interpretedObjective,
    reposTouched: input.plan.selectedRepoIds,
    agentsUsed,
    plan: input.plan.steps.map((s, idx) => `${idx + 1}. ${s.title} — ${s.detail}`),
    filesChanged: input.filesChanged,
    commandsRun: input.commandResults,
    validationResults: validations,
    risks: [
      ...input.plan.classification.riskHints,
      ...(input.plan.repoSelectionNotes ?? []),
      ...input.supervisorNotes,
    ],
    nextSteps: input.blocked
      ? [input.blockReason ?? "Resolve blockers and re-run."]
      : [
          "Review APPROVAL.md before letting agents execute code, dependency, or schema work.",
          "Paste worker briefs into your IDE agent or wire an LLM adapter.",
          "Run targeted tests in touched repos.",
          "Open PRs per repo when satisfied.",
        ],
    blocked: input.blocked,
    blockReason: input.blockReason,
    planningAutoApproved: input.planningAutoApproved,
    approvalChecklist: checklist,
  };
}

export function formatExecutionReportMd(r: ExecutionReport): string {
  const lines: string[] = [];
  lines.push("# Execution Report");
  lines.push("");
  lines.push("## Objective");
  lines.push(r.objective);
  lines.push("");
  lines.push("## Interpreted objective");
  lines.push(r.interpretedObjective);
  lines.push("");
  if (r.planningAutoApproved !== undefined) {
    lines.push("## Planning");
    lines.push(
      r.planningAutoApproved
        ? "- **Auto-approved**: plan + briefs generated without interactive confirmation."
        : "- Planning approval flag unset (see config).",
    );
    lines.push("");
  }
  lines.push("## Repos touched");
  lines.push(r.reposTouched.length ? r.reposTouched.map((x) => `- ${x}`).join("\n") : "- (none)");
  lines.push("");
  lines.push("## Agents used");
  lines.push(r.agentsUsed.map((x) => `- ${x}-agent`).join("\n"));
  lines.push("");
  lines.push("## Plan");
  lines.push(r.plan.length ? r.plan.map((x) => `- ${x}`).join("\n") : "- (empty)");
  lines.push("");
  if (r.approvalChecklist?.length) {
    lines.push("## Execution approval (human)");
    for (const a of r.approvalChecklist) {
      lines.push(`- **${a.category}**${a.requiresHumanApproval ? " _(approval required)_" : ""}: ${a.summary}`);
    }
    lines.push("");
  }
  lines.push("## Files changed");
  lines.push(r.filesChanged.length ? r.filesChanged.map((x) => `- ${x}`).join("\n") : "- (not tracked by swarm in v1 — use git diff in repos)");
  lines.push("");
  lines.push("## Commands run");
  for (const c of r.commandsRun) {
    const flag = c.skipped ? "skipped" : c.exitCode === 0 ? "ok" : `exit ${c.exitCode}`;
    lines.push(`- \`${c.command}\` (${flag}) @ ${c.cwd}`);
    if (c.reason) lines.push(`  - ${c.reason}`);
  }
  lines.push("");
  lines.push("## Validation results");
  for (const v of r.validationResults) {
    lines.push(`- ${v.label}: **${v.status}**${v.detail ? ` — ${v.detail}` : ""}`);
  }
  lines.push("");
  lines.push("## Risks / notes");
  lines.push(r.risks.length ? r.risks.map((x) => `- ${x}`).join("\n") : "- (none flagged)");
  lines.push("");
  lines.push("## Next steps");
  lines.push(r.nextSteps.map((x) => `- ${x}`).join("\n"));
  lines.push("");
  return lines.join("\n");
}
