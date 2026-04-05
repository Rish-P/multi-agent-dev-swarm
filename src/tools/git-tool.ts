import { execa } from "execa";
import type { MasterConfig } from "../registry/config-store.js";
import { runShell } from "./shell-tool.js";

export async function gitStatusPorcelain(cfg: MasterConfig, repoRoot: string, dryRun: boolean) {
  return runShell(cfg, "git status --porcelain", { cwd: repoRoot, dryRun, bypassApproval: true });
}

export async function gitDiffStat(cfg: MasterConfig, repoRoot: string, dryRun: boolean) {
  return runShell(cfg, "git diff --stat", { cwd: repoRoot, dryRun, bypassApproval: true });
}

export async function gitRevParseHead(repoRoot: string): Promise<string | undefined> {
  try {
    const r = await execa("git", ["rev-parse", "HEAD"], { cwd: repoRoot, reject: false });
    if (r.exitCode !== 0) return undefined;
    return String(r.stdout).trim();
  } catch {
    return undefined;
  }
}
