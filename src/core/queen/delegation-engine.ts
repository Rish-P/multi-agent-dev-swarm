import type { ExecutionPlan } from "../../models/execution-plan.js";
import type { RepoConfig } from "../../models/repo-config.js";
import type { AgentType, WorkerTask } from "../../models/agent-task.js";

function validationCommandsForRepos(repos: RepoConfig[], kinds: Array<"lint" | "typecheck" | "test">): string[] {
  const cmds: string[] = [];
  for (const r of repos) {
    for (const k of kinds) {
      const c = r.commands[k];
      if (c) cmds.push(`(${r.id}) ${c}`);
    }
  }
  return cmds;
}

export function createWorkerTasks(plan: ExecutionPlan, repos: RepoConfig[]): WorkerTask[] {
  const repoById = new Map(repos.map((r) => [r.id, r]));
  const scoped = plan.selectedRepoIds.map((id) => repoById.get(id)).filter(Boolean) as RepoConfig[];

  const tasks: WorkerTask[] = [];
  let n = 1;

  const agentSet = new Set<AgentType>();
  for (const s of plan.steps) for (const a of s.suggestedAgents) agentSet.add(a);

  for (const agentType of agentSet) {
    const relatedSteps = plan.steps.filter((s) => s.suggestedAgents.includes(agentType));
    if (!relatedSteps.length) continue;

    const repoIds = uniq(
      relatedSteps.flatMap((s) => s.repos).filter((id) => plan.selectedRepoIds.includes(id)),
    );
    const reposForTask = repoIds.map((id) => repoById.get(id)).filter(Boolean) as RepoConfig[];

    const objectiveLines = relatedSteps.map((s) => `- ${s.title}: ${s.detail}`);
    const objective = [`Agent type: ${agentType}`, "", ...objectiveLines].join("\n");

    const allowedPaths = reposForTask.map((r) => r.path);

    const inheritedSkills: string[] = ["org/master", ...repoIds.map((id) => `repo/${id}`), `agent/${agentType}`];

    const constraints: string[] = [
      "Follow org guardrails and repo conventions.",
      "Do not touch unrelated files.",
      "Surface risks before risky operations (migrations, dependency upgrades, deploys).",
    ];

    const validationCommands =
      agentType === "qa" || agentType === "release"
        ? validationCommandsForRepos(scoped.length ? scoped : repos, ["lint", "typecheck", "test"])
        : agentType === "backend" || agentType === "frontend"
          ? validationCommandsForRepos(reposForTask.length ? reposForTask : scoped, ["lint", "typecheck", "test"])
          : undefined;

    tasks.push({
      id: `worker-${n++}-${agentType}`,
      agentType,
      objective,
      repos: repoIds.length ? repoIds : plan.selectedRepoIds,
      allowedPaths: allowedPaths.length ? allowedPaths : scoped.map((r) => r.path),
      inheritedSkills,
      constraints,
      validationCommands,
    });
  }

  return tasks;
}

function uniq(xs: string[]): string[] {
  return [...new Set(xs)];
}
