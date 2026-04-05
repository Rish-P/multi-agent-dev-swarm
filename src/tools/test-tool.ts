import type { MasterConfig } from "../registry/config-store.js";
import type { RepoConfig } from "../models/repo-config.js";
import { runShell } from "./shell-tool.js";

export async function runRepoValidation(
  cfg: MasterConfig,
  repo: RepoConfig,
  which: Array<"lint" | "typecheck" | "test">,
  opts: { dryRun: boolean; cwdOverride?: string },
) {
  const cwd = opts.cwdOverride ?? repo.path;
  const cmds: string[] = [];
  for (const w of which) {
    const c = repo.commands[w];
    if (c) cmds.push(c);
  }
  const results = [];
  for (const command of cmds) {
    results.push({
      command,
      ...(await runShell(cfg, command, { cwd, dryRun: opts.dryRun, bypassApproval: true })),
    });
  }
  return results;
}
