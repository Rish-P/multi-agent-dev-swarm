import { writeFile } from "node:fs/promises";
import prompts from "prompts";
import YAML from "yaml";
import { repoConfigSchema, type RepoKind } from "../../models/repo-config.js";
import { repoConfigFilePath } from "../../registry/repo-registry.js";
import { ensureDir, swarmReposDir } from "../../utils/path.js";
import { createLogger } from "../../utils/logger.js";

async function askList(message: string, initial = ""): Promise<string[]> {
  const { value } = await prompts({
    type: "text",
    name: "value",
    message,
    initial,
  });
  if (value === undefined) return [];
  return String(value)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function cmdRepoAdd(root: string): Promise<void> {
  const log = createLogger();
  await ensureDir(swarmReposDir(root));

  const r = await prompts([
    { type: "text", name: "id", message: "Project id (slug)", validate: (v: string) => (v ? true : "Required") },
    { type: "text", name: "name", message: "Human name" },
    {
      type: "text",
      name: "path",
      message: "Absolute path to repo root",
      validate: (v: string) => (v ? true : "Required"),
    },
    {
      type: "select",
      name: "kind",
      message: "Repo kind",
      choices: [
        { title: "backend", value: "backend" },
        { title: "frontend", value: "frontend" },
        { title: "fullstack", value: "fullstack" },
        { title: "mobile", value: "mobile" },
        { title: "infra", value: "infra" },
        { title: "shared-lib", value: "shared-lib" },
        { title: "docs", value: "docs" },
        { title: "other", value: "other" },
      ],
    },
  ]);

  if (!r.id) {
    log.warn("Cancelled.");
    return;
  }

  const langs = await askList("Languages (comma-separated)", "typescript");
  const frameworks = await askList("Frameworks (comma-separated)");
  const { pm } = await prompts({
    type: "text",
    name: "pm",
    message: "Package manager",
    initial: "pnpm",
  });
  const cmds = await prompts([
    { type: "text", name: "lint", message: "Lint command (optional)", initial: "pnpm lint" },
    { type: "text", name: "typecheck", message: "Typecheck command (optional)", initial: "pnpm typecheck" },
    { type: "text", name: "test", message: "Test command (optional)", initial: "pnpm test" },
    { type: "text", name: "build", message: "Build command (optional)", initial: "pnpm build" },
  ]);

  const arch = await prompts({
    type: "text",
    name: "style",
    message: "Architecture style (short)",
    initial: "modular monolith",
  });

  const domain = await prompts({
    type: "text",
    name: "summary",
    message: "Domain summary (what this repo owns)",
  });

  const deps = await askList("depends_on repo ids (comma-separated)");

  const appr = await askList("approval require_for tokens (comma-separated)", "migrations,dependency-upgrades");

  const draft = {
    id: String(r.id),
    name: String(r.name || r.id),
    path: String(r.path),
    kind: r.kind as RepoKind,
    languages: langs,
    frameworks,
    package_manager: pm ? String(pm) : undefined,
    commands: {
      lint: cmds.lint || undefined,
      typecheck: cmds.typecheck || undefined,
      test: cmds.test || undefined,
      build: cmds.build || undefined,
    },
    domain: domain.summary ? { summary: String(domain.summary) } : undefined,
    architecture: arch.style ? { style: String(arch.style) } : undefined,
    integrations: deps.length ? { depends_on: deps } : undefined,
    approval: appr.length ? { require_for: appr } : undefined,
  };

  const parsed = repoConfigSchema.safeParse(draft);
  if (!parsed.success) {
    log.error(parsed.error.message);
    return;
  }

  const outPath = repoConfigFilePath(root, parsed.data.id);
  await writeFile(outPath, YAML.stringify(parsed.data, { lineWidth: 120 }), "utf8");
  log.info(`Wrote ${outPath}`);
}
