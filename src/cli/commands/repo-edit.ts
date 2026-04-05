import { execa } from "execa";
import { loadAllRepos } from "../../registry/repo-registry.js";
import prompts from "prompts";
import { createLogger } from "../../utils/logger.js";
import { repoConfigFilePath } from "../../registry/repo-registry.js";

export async function cmdRepoEdit(root: string, repoId?: string): Promise<void> {
  const log = createLogger();
  const repos = await loadAllRepos(root);
  let id = repoId;
  if (!id) {
    const { pick } = await prompts({
      type: "select",
      name: "pick",
      message: "Repo to edit",
      choices: repos.map((r) => ({ title: `${r.id} — ${r.name}`, value: r.id })),
    });
    id = pick as string | undefined;
  }
  if (!id) {
    log.warn("Cancelled.");
    return;
  }
  const p = repoConfigFilePath(root, id);
  const editor = process.env.EDITOR || process.env.VISUAL || "vi";
  log.info(`Opening ${p} with: ${editor}`);
  await execa(`${editor} ${JSON.stringify(p)}`, { stdio: "inherit", cwd: root, shell: true });
}
