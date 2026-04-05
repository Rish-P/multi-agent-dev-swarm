import type { LoadedSkill } from "../models/skill.js";
import type { MasterConfig } from "../registry/config-store.js";
import { loadSkills } from "./skill-loader.js";

export async function loadOrgContext(root: string, cfg: MasterConfig): Promise<{ skills: LoadedSkill[] }> {
  const skills = await loadSkills(cfg.skills.org, root);
  return { skills };
}
