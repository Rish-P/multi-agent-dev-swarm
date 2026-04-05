import type { MasterConfig } from "../../registry/config-store.js";
import type { RepoConfig } from "../../models/repo-config.js";

export function repoRequiresApprovalFor(repo: RepoConfig, action: string): boolean {
  const set = new Set((repo.approval?.require_for ?? []).map((x) => x.toLowerCase()));
  return set.has(action.toLowerCase());
}

export function masterRequiresApproval(cfg: MasterConfig, action: string): boolean {
  return cfg.approval.require_for.map((x) => x.toLowerCase()).includes(action.toLowerCase());
}
