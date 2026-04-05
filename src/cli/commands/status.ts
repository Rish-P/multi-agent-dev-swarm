import { readdir } from "node:fs/promises";
import path from "node:path";
import chalk from "chalk";
import { loadMasterConfig } from "../../registry/config-store.js";
import { loadAllRepos } from "../../registry/repo-registry.js";
import { swarmRunsDir } from "../../utils/path.js";
import { pathExists } from "../../utils/path.js";
import { createLogger } from "../../utils/logger.js";

export async function cmdStatus(root: string): Promise<void> {
  const log = createLogger();
  const cfg = await loadMasterConfig(root).catch(() => null);
  if (!cfg) {
    log.error("No swarm config. Run: swarm init");
    process.exitCode = 1;
    return;
  }
  const repos = await loadAllRepos(root);
  const runsDir = swarmRunsDir(root);
  let runs = 0;
  if (await pathExists(runsDir)) {
    runs = (await readdir(runsDir)).length;
  }
  console.log(chalk.bold("Swarm status"));
  console.log(`- org: ${cfg.org_name}`);
  console.log(`- repos registered: ${repos.length}`);
  console.log(`- run folders: ${runs} (${path.relative(root, runsDir)})`);
}
