import type { RepoConfig } from "../models/repo-config.js";
import type { LoadedSkill } from "../models/skill.js";
import { loadSkillFromPath } from "./skill-loader.js";

export async function loadRepoSkill(root: string, repo: RepoConfig): Promise<LoadedSkill | undefined> {
  if (!repo.skill_path) return undefined;
  return loadSkillFromPath(repo.skill_path, root);
}

export function repoContextSummary(repo: RepoConfig): string {
  const lines: string[] = [];
  lines.push(`# ${repo.name} (${repo.id})`);
  lines.push(`- kind: ${repo.kind}`);
  lines.push(`- path: ${repo.path}`);
  if (repo.languages.length) lines.push(`- languages: ${repo.languages.join(", ")}`);
  if (repo.frameworks.length) lines.push(`- frameworks: ${repo.frameworks.join(", ")}`);
  if (repo.package_manager) lines.push(`- package_manager: ${repo.package_manager}`);
  if (repo.domain?.summary) lines.push(`- domain: ${repo.domain.summary}`);
  if (repo.architecture?.style) lines.push(`- architecture.style: ${repo.architecture.style}`);
  const cmds = repo.commands;
  const cmdLine = Object.entries(cmds)
    .filter(([, v]) => !!v)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
  if (cmdLine) lines.push(`- commands: ${cmdLine}`);
  if (repo.integrations?.depends_on?.length) {
    lines.push(`- depends_on: ${repo.integrations.depends_on.join(", ")}`);
  }
  if (repo.notes?.length) lines.push(`- notes:\n${repo.notes.map((n) => `  - ${n}`).join("\n")}`);
  return lines.join("\n");
}
