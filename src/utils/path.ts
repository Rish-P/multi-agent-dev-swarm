import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

export function resolveSwarmRoot(cwd: string = process.cwd()): string {
  return path.resolve(cwd);
}

export function swarmDir(root: string): string {
  return path.join(root, ".swarm");
}

export function swarmReposDir(root: string): string {
  return path.join(swarmDir(root), "repos");
}

export function swarmRunsDir(root: string): string {
  return path.join(swarmDir(root), "runs");
}

export function swarmLogsDir(root: string): string {
  return path.join(swarmDir(root), "logs");
}

export function swarmCacheDir(root: string): string {
  return path.join(swarmDir(root), "cache");
}

export async function ensureDir(p: string): Promise<void> {
  await mkdir(p, { recursive: true });
}

export async function pathExists(p: string): Promise<boolean> {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}
