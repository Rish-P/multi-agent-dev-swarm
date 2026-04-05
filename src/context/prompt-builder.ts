import type { AgentType, WorkerTask } from "../models/agent-task.js";
import type { RepoConfig } from "../models/repo-config.js";
import type { LoadedSkill } from "../models/skill.js";

function skillBlock(title: string, skill?: LoadedSkill): string {
  if (!skill) return "";
  return [
    `### ${title}`,
    skill.raw.trim(),
    "",
  ].join("\n");
}

export function buildWorkerBrief(input: {
  task: WorkerTask;
  orgSkills: LoadedSkill[];
  agentSkill?: LoadedSkill;
  repoSkills: { repoId: string; skill?: LoadedSkill }[];
  repos: RepoConfig[];
  executionApprovalAppendix?: string;
}): string {
  const { task, orgSkills, agentSkill, repoSkills, repos, executionApprovalAppendix } = input;
  const repoById = new Map(repos.map((r) => [r.id, r]));

  const lines: string[] = [];
  lines.push(`You are the **${task.agentType}** agent.`);
  lines.push("");
  lines.push("## Objective");
  lines.push(task.objective);
  lines.push("");
  lines.push("## Scoped repos");
  for (const id of task.repos) {
    const r = repoById.get(id);
    lines.push(`- ${id}${r ? `: ${r.path}` : ""}`);
  }
  lines.push("");
  lines.push("## Allowed paths (prefixes)");
  lines.push(task.allowedPaths.length ? task.allowedPaths.map((p) => `- ${p}`).join("\n") : "- (entire scoped repos — still avoid unrelated files)");
  lines.push("");
  if (task.constraints.length) {
    lines.push("## Constraints");
    lines.push(task.constraints.map((c) => `- ${c}`).join("\n"));
    lines.push("");
  }
  if (task.validationCommands?.length) {
    lines.push("## Validation commands");
    lines.push(task.validationCommands.map((c) => `- ${c}`).join("\n"));
    lines.push("");
  }
  lines.push("## Inherited skills");
  for (const s of orgSkills) {
    lines.push(`- org: ${s.path}`);
  }
  for (const rs of repoSkills) {
    if (rs.skill) lines.push(`- repo ${rs.repoId}: ${rs.skill.path}`);
  }
  if (agentSkill) lines.push(`- agent: ${agentSkill.path}`);
  lines.push("");
  lines.push("## Skill contents");
  for (const s of orgSkills) lines.push(skillBlock("Org skill", s));
  for (const rs of repoSkills) {
    if (rs.skill) lines.push(skillBlock(`Repo skill (${rs.repoId})`, rs.skill));
  }
  lines.push(skillBlock("Agent skill", agentSkill));
  lines.push("## Output");
  lines.push("- summary of intended changes");
  lines.push("- files changed");
  lines.push("- commands run");
  lines.push("- concerns if blocked");
  lines.push("");
  if (executionApprovalAppendix?.trim()) {
    lines.push(executionApprovalAppendix.trim());
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}

export function agentLabel(t: AgentType): string {
  switch (t) {
    case "backend":
      return "backend";
    case "frontend":
      return "frontend";
    case "qa":
      return "qa";
    case "infra":
      return "infra";
    case "docs":
      return "docs";
    case "release":
      return "release";
    case "refactor":
      return "refactor";
    case "triage":
      return "triage";
    default:
      return t;
  }
}
