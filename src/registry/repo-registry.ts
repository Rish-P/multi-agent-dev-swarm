import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { repoConfigSchema, type RepoConfig } from "../models/repo-config.js";
import { SwarmError } from "../utils/errors.js";
import { pathExists, swarmReposDir } from "../utils/path.js";

export async function listRepoConfigPaths(root: string): Promise<string[]> {
  const dir = swarmReposDir(root);
  if (!(await pathExists(dir))) return [];
  const names = await readdir(dir);
  return names
    .filter((n) => n.endsWith(".yaml") || n.endsWith(".yml"))
    .map((n) => path.join(dir, n))
    .sort();
}

export async function loadRepoConfigFile(filePath: string): Promise<RepoConfig> {
  const raw = await readFile(filePath, "utf8");
  const data = YAML.parse(raw) ?? {};
  const parsed = repoConfigSchema.safeParse(data);
  if (!parsed.success) {
    throw new SwarmError(`Invalid repo config ${filePath}: ${parsed.error.message}`, "REPO_CONFIG_INVALID");
  }
  return parsed.data;
}

export async function loadAllRepos(root: string): Promise<RepoConfig[]> {
  const paths = await listRepoConfigPaths(root);
  const out: RepoConfig[] = [];
  for (const p of paths) {
    out.push(await loadRepoConfigFile(p));
  }
  return out;
}

export function repoConfigFilePath(root: string, id: string): string {
  const safe = id.replace(/[^a-zA-Z0-9._-]/g, "-");
  return path.join(swarmReposDir(root), `${safe}.yaml`);
}

export async function getRepoById(root: string, id: string): Promise<RepoConfig | undefined> {
  const repos = await loadAllRepos(root);
  return repos.find((r) => r.id === id);
}
