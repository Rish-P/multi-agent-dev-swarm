import { execa } from "execa";
import chalk from "chalk";
import { loadMasterConfig } from "../../registry/config-store.js";
import { loadAllRepos } from "../../registry/repo-registry.js";
import { gcloudVersion } from "../../tools/gcloud-tool.js";
import { pathExists } from "../../utils/path.js";
import { createLogger } from "../../utils/logger.js";

async function which(cmd: string): Promise<boolean> {
  const r = await execa("which", [cmd], { reject: false });
  return r.exitCode === 0;
}

export async function cmdDoctor(root: string): Promise<void> {
  const log = createLogger();
  let ok = true;

  const node = process.version;
  console.log(chalk.bold("Environment"));
  console.log(`- node: ${node}`);

  const cfg = await loadMasterConfig(root).catch((e) => {
    log.error(String(e));
    ok = false;
    return null;
  });
  if (!cfg) {
    process.exitCode = 1;
    return;
  }

  console.log(chalk.bold("\nTools"));
  console.log(`- shell tool enabled: ${cfg.tools.shell}`);
  console.log(`- git tool enabled: ${cfg.tools.git}`);
  console.log(`- gcloud tool enabled: ${cfg.tools.gcloud}`);

  if (cfg.tools.git) {
    const g = await which("git");
    console.log(`- git installed: ${g}`);
    if (!g) ok = false;
  }
  if (cfg.tools.gcloud) {
    const gc = await which("gcloud");
    console.log(`- gcloud installed: ${gc}`);
    if (!gc) ok = false;
    const v = await gcloudVersion(cfg, true);
    if (v.reason) console.log(chalk.gray(`  ${v.reason}`));
  }

  const rg = await which("rg");
  console.log(`- ripgrep (rg) installed: ${rg} (optional)`);

  console.log(chalk.bold("\nRepos"));
  const repos = await loadAllRepos(root);
  console.log(`- registered: ${repos.length}`);
  for (const r of repos) {
    const exists = await pathExists(r.path);
    const mark = exists ? chalk.green("ok") : chalk.red("missing path");
    console.log(`  - ${r.id}: ${mark} ${r.path}`);
    if (!exists) ok = false;
  }

  process.exitCode = ok ? 0 : 1;
}
