import chalk from "chalk";
import { loadAllRepos } from "../../registry/repo-registry.js";
import { createLogger } from "../../utils/logger.js";

export async function cmdRepoList(root: string): Promise<void> {
  const log = createLogger();
  const repos = await loadAllRepos(root);
  if (!repos.length) {
    log.info("No repos registered. Run: swarm repo add");
    return;
  }
  for (const r of repos) {
    console.log(
      `${chalk.bold(r.id)}  ${chalk.gray(r.kind)}  ${r.name}\n  ${chalk.cyan(r.path)}`,
    );
  }
}
