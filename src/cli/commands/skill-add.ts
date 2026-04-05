import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prompts from "prompts";
import { createLogger } from "../../utils/logger.js";
import { pathExists } from "../../utils/path.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.join(here, "..", "..", "..", "templates");

export async function cmdSkillAdd(root: string): Promise<void> {
  const log = createLogger();
  const { kind } = await prompts({
    type: "select",
    name: "kind",
    message: "Skill template",
    choices: [
      { title: "org", value: "org" },
      { title: "backend agent", value: "backend" },
      { title: "frontend agent", value: "frontend" },
      { title: "qa agent", value: "qa" },
      { title: "repo-specific", value: "repo" },
    ],
  });
  if (!kind) {
    log.warn("Cancelled.");
    return;
  }

  const map: Record<string, string> = {
    org: "org-skill.template.md",
    backend: "backend-skill.template.md",
    frontend: "frontend-skill.template.md",
    qa: "qa-skill.template.md",
    repo: "repo-skill.template.md",
  };

  const { dest } = await prompts({
    type: "text",
    name: "dest",
    message: "Destination path relative to repo root",
    initial:
      kind === "org"
        ? "skills/org/my-org-skill.md"
        : kind === "repo"
          ? "skills/repos/my-repo.md"
          : `skills/agents/${kind}-custom.md`,
  });
  if (!dest) {
    log.warn("Cancelled.");
    return;
  }

  const srcName = map[kind as string];
  const src = path.join(templatesDir, srcName);
  const out = path.join(root, String(dest));
  if (await pathExists(out)) {
    log.error(`Refusing to overwrite: ${out}`);
    process.exitCode = 1;
    return;
  }
  await mkdir(path.dirname(out), { recursive: true });
  await copyFile(src, out);
  log.info(`Copied template to ${out}`);
}
