import path from "node:path";
import prompts from "prompts";
import { initMasterConfig } from "../../registry/config-store.js";
import { ensureDir, pathExists, swarmDir, swarmReposDir, swarmRunsDir, swarmCacheDir, swarmLogsDir } from "../../utils/path.js";
import { createLogger } from "../../utils/logger.js";

export async function cmdInit(root: string): Promise<void> {
  const log = createLogger();
  await ensureDir(swarmDir(root));
  await ensureDir(swarmReposDir(root));
  await ensureDir(swarmRunsDir(root));
  await ensureDir(swarmCacheDir(root));
  await ensureDir(swarmLogsDir(root));

  const exists = await pathExists(path.join(swarmDir(root), "config.yaml"));
  if (exists) {
    const { overwrite } = await prompts({
      type: "confirm",
      name: "overwrite",
      message: ".swarm/config.yaml already exists. Re-run interactive setup?",
      initial: false,
    });
    if (!overwrite) {
      log.info("Leaving existing config in place.");
      return;
    }
  }

  const r = await prompts([
    {
      type: "text",
      name: "org_name",
      message: "Organization name",
      initial: "local-org",
    },
    {
      type: "text",
      name: "orgSkill",
      message: "Org skill path (relative to repo root)",
      initial: "skills/org/master-guardrail.md",
    },
    {
      type: "confirm",
      name: "git",
      message: "Enable git tool?",
      initial: true,
    },
    {
      type: "confirm",
      name: "gcloud",
      message: "Enable gcloud tool?",
      initial: false,
    },
    {
      type: "confirm",
      name: "starterSkills",
      message: "Point config at starter agent skills under skills/agents/?",
      initial: true,
    },
  ]);

  if (r.org_name === undefined) {
    log.warn("Init cancelled.");
    return;
  }

  const cfg = await initMasterConfig(root, {
    org_name: String(r.org_name),
    skills: {
      org: [String(r.orgSkill || "skills/org/master-guardrail.md")],
      agents: r.starterSkills
        ? {
            backend: "skills/agents/backend.md",
            frontend: "skills/agents/frontend.md",
            qa: "skills/agents/qa.md",
            infra: "skills/agents/infra.md",
            docs: "skills/agents/docs.md",
            release: "skills/agents/release.md",
          }
        : {},
    },
    tools: { shell: true, git: !!r.git, gcloud: !!r.gcloud },
  });

  log.info(`Initialized swarm at ${swarmDir(root)}`);
}

export async function cmdInitNonInteractive(root: string): Promise<void> {
  const log = createLogger();
  await ensureDir(swarmDir(root));
  await ensureDir(swarmReposDir(root));
  await ensureDir(swarmRunsDir(root));
  await ensureDir(swarmCacheDir(root));
  await ensureDir(swarmLogsDir(root));
  if (!(await pathExists(path.join(swarmDir(root), "config.yaml")))) {
    await initMasterConfig(root);
  }
  log.info(`Swarm ready at ${swarmDir(root)}`);
}
