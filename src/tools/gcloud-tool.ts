import type { MasterConfig } from "../registry/config-store.js";
import { runShell } from "./shell-tool.js";

export async function gcloudVersion(cfg: MasterConfig, dryRun: boolean) {
  if (!cfg.tools.gcloud) {
    return {
      stdout: "",
      stderr: "",
      exitCode: null as number | null,
      skipped: true as const,
      reason: "gcloud tool disabled in config",
    };
  }
  return runShell(cfg, "gcloud --version", { cwd: process.cwd(), dryRun });
}
