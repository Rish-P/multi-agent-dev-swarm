import { writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { buildWorkerBrief } from "../../context/prompt-builder.js";
import { loadOrgContext } from "../../context/org-context-loader.js";
import { loadRepoSkill, repoContextSummary } from "../../context/repo-context-loader.js";
import { loadSkillFromPath } from "../../context/skill-loader.js";
import type { ExecutionPlan } from "../../models/execution-plan.js";
import type { RepoConfig } from "../../models/repo-config.js";
import { loadMasterConfig, type MasterConfig } from "../../registry/config-store.js";
import { loadAllRepos } from "../../registry/repo-registry.js";
import { ensureDir, swarmRunsDir } from "../../utils/path.js";
import { safeJsonStringify } from "../../utils/json.js";
import { classifyTaskPrompt } from "./task-classifier.js";
import { selectRelevantRepos } from "./repo-selector.js";
import { buildExecutionPlan } from "./planner.js";
import { createWorkerTasks } from "./delegation-engine.js";
import { superviseRun } from "./execution-supervisor.js";
import { buildExecutionReport, formatExecutionReportMd } from "./final-summarizer.js";
import {
  buildApprovalManifest,
  formatApprovalBriefForWorkers,
  formatApprovalManifestMd,
} from "./approval-policy.js";

export type QueenRunInput = {
  root: string;
  prompt: string;
  repoFilter?: string[];
  planOnly: boolean;
  dryRun: boolean;
  runValidations: boolean;
  maxParallelAgents: number;
  /** When true, shell commands that match `approval.require_for` may run (use sparingly). */
  shellApproved?: boolean;
};

export type QueenRunOutput = {
  runDir: string;
  runId: string;
  plan: ExecutionPlan;
  reportPath: string;
  approvalPath: string;
};

async function loadAgentSkill(root: string, cfg: MasterConfig, key: string) {
  const rel = cfg.skills.agents[key];
  if (!rel) return undefined;
  return loadSkillFromPath(rel, root);
}

export async function runQueenTask(input: QueenRunInput): Promise<QueenRunOutput> {
  const root = input.root;
  const cfg = await loadMasterConfig(root);
  const repos = await loadAllRepos(root);
  const classification = classifyTaskPrompt(input.prompt);
  const selection = selectRelevantRepos(input.prompt, repos, classification, input.repoFilter);
  const plan = buildExecutionPlan({
    prompt: input.prompt,
    classification,
    selectedRepos: selection.repos,
    repoSelectionNotes: selection.notes,
  });
  const manifest = buildApprovalManifest(input.prompt, classification, plan, cfg);
  const tasks = createWorkerTasks(plan, repos);

  const runId = randomUUID();
  const runDir = path.join(swarmRunsDir(root), runId);
  await ensureDir(runDir);
  await ensureDir(path.join(runDir, "briefs"));

  const { skills: orgSkills } = await loadOrgContext(root, cfg);

  const contextBundle: string[] = [];
  contextBundle.push("# Context bundle");
  contextBundle.push("");
  contextBundle.push("## Org skills");
  for (const s of orgSkills) contextBundle.push(`- ${s.path}`);
  contextBundle.push("");
  contextBundle.push("## Repos");
  for (const r of selection.repos.length ? selection.repos : repos) {
    contextBundle.push(repoContextSummary(r));
    contextBundle.push("");
  }

  const approvalAppendix = formatApprovalBriefForWorkers(manifest);

  for (const t of tasks) {
    const agentSkill = await loadAgentSkill(root, cfg, t.agentType).catch(() => undefined);
    const repoSkills = [];
    for (const id of t.repos) {
      const repo = repos.find((r) => r.id === id);
      const sk = repo ? await loadRepoSkill(root, repo).catch(() => undefined) : undefined;
      repoSkills.push({ repoId: id, skill: sk });
    }
    const md = buildWorkerBrief({
      task: t,
      orgSkills,
      agentSkill,
      repoSkills,
      repos,
      executionApprovalAppendix: approvalAppendix,
    });
    await writeFile(path.join(runDir, "briefs", `${t.id}.md`), md, "utf8");
  }

  await writeFile(path.join(runDir, "plan.json"), safeJsonStringify(plan), "utf8");

  const approvalPath = path.join(runDir, "APPROVAL.md");
  await writeFile(approvalPath, formatApprovalManifestMd(manifest, plan.selectedRepoIds), "utf8");
  await writeFile(path.join(runDir, "approval-manifest.json"), safeJsonStringify(manifest), "utf8");

  const sup = await superviseRun({
    cfg,
    tasks,
    repos,
    dryRun: input.dryRun,
    runValidations: input.runValidations,
    planOnly: input.planOnly,
  });

  const approvalChecklist = manifest.items.map((it) => ({
    category: it.category,
    summary: it.summary,
    requiresHumanApproval: it.requiresHumanApproval,
  }));

  const report = buildExecutionReport({
    runId,
    plan,
    tasks,
    commandResults: sup.commandResults,
    supervisorNotes: sup.notes,
    filesChanged: [],
    planningAutoApproved: cfg.approval.planning_auto_approve,
    approvalChecklist,
  });

  const reportPath = path.join(runDir, "execution-report.md");
  if (cfg.execution.write_execution_reports) {
    await writeFile(reportPath, formatExecutionReportMd(report), "utf8");
  }

  await writeFile(path.join(runDir, "context-bundle.md"), contextBundle.join("\n"), "utf8");

  await writeFile(path.join(runDir, "execution-report.json"), safeJsonStringify(report), "utf8");
  await writeFile(
    path.join(runDir, "run-meta.json"),
    safeJsonStringify({
      maxParallelAgents: input.maxParallelAgents,
      planOnly: input.planOnly,
      dryRun: input.dryRun,
      runValidations: input.runValidations,
      shellApproved: !!input.shellApproved,
      planningAutoApproved: cfg.approval.planning_auto_approve,
      intent: plan.classification.intent,
    }),
    "utf8",
  );

  return { runDir, runId, plan, reportPath, approvalPath };
}

export async function buildPlanOnly(root: string, prompt: string, repoFilter?: string[]): Promise<ExecutionPlan> {
  const repos = await loadAllRepos(root);
  const classification = classifyTaskPrompt(prompt);
  const selection = selectRelevantRepos(prompt, repos, classification, repoFilter);
  return buildExecutionPlan({
    prompt,
    classification,
    selectedRepos: selection.repos,
    repoSelectionNotes: selection.notes,
  });
}
