import { execa } from "execa";
import type { MasterConfig } from "../registry/config-store.js";
import { actionRequiresApproval, classifyShellCommand } from "../core/queen/approval-gates.js";
import { SwarmError } from "../utils/errors.js";

export type ShellOptions = {
  cwd: string;
  timeoutMs?: number;
  env?: NodeJS.ProcessEnv;
  dryRun?: boolean;
  /** Read-only / introspection commands that must not be blocked by approval gates */
  bypassApproval?: boolean;
  /** User explicitly approved risky commands for this run */
  approved?: boolean;
};

export async function runShell(
  cfg: MasterConfig,
  command: string,
  opts: ShellOptions,
): Promise<{ stdout: string; stderr: string; exitCode: number | null; skipped?: boolean; reason?: string }> {
  const kinds = classifyShellCommand(command);
  const envApproved = process.env.SWARM_APPROVE === "1" || process.env.SWARM_APPROVE === "true";
  const approved = !!opts.approved || envApproved;
  const needsApproval = actionRequiresApproval(cfg, kinds);
  if (needsApproval && !opts.bypassApproval && !approved) {
    return {
      stdout: "",
      stderr: "",
      exitCode: null,
      skipped: true,
      reason: `Approval required for: ${kinds.join(", ")} (command blocked)`,
    };
  }
  if (opts.dryRun) {
    return {
      stdout: "",
      stderr: "",
      exitCode: null,
      skipped: true,
      reason: "dry-run",
    };
  }
  try {
    const r = await execa(command, {
      shell: true,
      cwd: opts.cwd,
      timeout: opts.timeoutMs ?? 600_000,
      env: { ...process.env, ...opts.env },
      reject: false,
      all: false,
    });
    return {
      stdout: String(r.stdout ?? ""),
      stderr: String(r.stderr ?? ""),
      exitCode: r.exitCode ?? null,
    };
  } catch (e) {
    throw new SwarmError(`shell failed: ${command}`, "SHELL_FAILED", e);
  }
}
