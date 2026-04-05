import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadMasterConfig } from "../../registry/config-store.js";
import { parseSkillMarkdown } from "../../context/skill-loader.js";
import { createLogger } from "../../utils/logger.js";
import { pathExists } from "../../utils/path.js";

export async function cmdSkillValidate(root: string): Promise<void> {
  const log = createLogger();
  const cfg = await loadMasterConfig(root);
  const paths: string[] = [...cfg.skills.org, ...Object.values(cfg.skills.agents)];
  let errors = 0;
  for (const rel of paths) {
    const abs = path.isAbsolute(rel) ? rel : path.join(root, rel);
    if (!(await pathExists(abs))) {
      log.error(`Missing skill file: ${abs}`);
      errors++;
      continue;
    }
    const raw = await readFile(abs, "utf8");
    const sections = parseSkillMarkdown(raw);
    const keys = Object.keys(sections).filter((k) => (sections as Record<string, string | undefined>)[k]);
    log.info(`${rel}: parsed sections [${keys.join(", ")}]`);
  }
  if (errors) process.exitCode = 1;
}
