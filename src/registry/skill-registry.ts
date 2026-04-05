import type { MasterConfig } from "./config-store.js";

export function resolveAgentSkillPath(cfg: MasterConfig, agentKey: string): string | undefined {
  return cfg.skills.agents[agentKey];
}

export function listOrgSkillPaths(cfg: MasterConfig): string[] {
  return [...cfg.skills.org];
}
