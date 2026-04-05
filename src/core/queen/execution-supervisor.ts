import type { MasterConfig } from "../../registry/config-store.js";
import type { RepoConfig } from "../../models/repo-config.js";
import type { WorkerTask } from "../../models/agent-task.js";
import type { CommandRunResult } from "../../models/execution-report.js";
import { gitDiffStat, gitStatusPorcelain } from "../../tools/git-tool.js";
import { runRepoValidation } from "../../tools/test-tool.js";
import { pathExists } from "../../utils/path.js";

export async function superviseRun(input: {
  cfg: MasterConfig;
  tasks: WorkerTask[];
  repos: RepoConfig[];
  dryRun: boolean;
  runValidations: boolean;
  planOnly: boolean;
}): Promise<{ commandResults: CommandRunResult[]; notes: string[] }> {
  const { cfg, tasks, repos, dryRun, runValidations, planOnly } = input;
  const commandResults: CommandRunResult[] = [];
  const notes: string[] = [];

  if (planOnly) {
    notes.push("plan-only: no commands executed");
    return { commandResults, notes };
  }

  const repoById = new Map(repos.map((r) => [r.id, r]));

  for (const t of tasks) {
    for (const id of t.repos) {
      const r = repoById.get(id);
      if (!r) continue;
      if (!(await pathExists(r.path))) {
        notes.push(`repo path missing on disk: ${id} -> ${r.path}`);
        continue;
      }
      const st = await gitStatusPorcelain(cfg, r.path, dryRun);
      commandResults.push({
        cwd: r.path,
        command: "git status --porcelain",
        exitCode: st.exitCode,
        stdout: st.stdout,
        stderr: st.stderr,
        skipped: st.skipped,
        reason: st.reason,
      });
      const df = await gitDiffStat(cfg, r.path, dryRun);
      commandResults.push({
        cwd: r.path,
        command: "git diff --stat",
        exitCode: df.exitCode,
        stdout: df.stdout,
        stderr: df.stderr,
        skipped: df.skipped,
        reason: df.reason,
      });
    }
  }

  if (runValidations) {
    const targets = repos.filter((r) => input.tasks.some((t) => t.repos.includes(r.id)));
    for (const r of targets) {
      if (!(await pathExists(r.path))) continue;
      const vr = await runRepoValidation(cfg, r, ["lint", "typecheck", "test"], { dryRun });
      for (const row of vr) {
        commandResults.push({
          cwd: r.path,
          command: row.command,
          exitCode: row.exitCode,
          stdout: row.stdout,
          stderr: row.stderr,
          skipped: row.skipped,
          reason: row.reason,
        });
      }
    }
  }

  return { commandResults, notes };
}
