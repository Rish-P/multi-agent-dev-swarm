import { readFile, writeFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { SwarmError } from "../utils/errors.js";
import { pathExists } from "../utils/path.js";

export async function readTextFile(absPath: string): Promise<string> {
  return readFile(absPath, "utf8");
}

export async function writeTextFile(absPath: string, content: string): Promise<void> {
  await writeFile(absPath, content, "utf8");
}

export async function listDir(absPath: string): Promise<string[]> {
  return readdir(absPath);
}

export async function safeReadRepoFile(repoRoot: string, relPath: string): Promise<string> {
  const abs = path.resolve(repoRoot, relPath);
  const root = path.resolve(repoRoot);
  if (!abs.startsWith(root + path.sep) && abs !== root) {
    throw new SwarmError(`Path escapes repo root: ${relPath}`, "FS_ESCAPE");
  }
  return readFile(abs, "utf8");
}

export async function treeSummary(repoRoot: string, maxDepth = 2, maxEntries = 80): Promise<string> {
  if (!(await pathExists(repoRoot))) return `(missing) ${repoRoot}`;
  const lines: string[] = [];

  async function walk(dir: string, depth: number): Promise<void> {
    if (lines.length >= maxEntries) return;
    if (depth > maxDepth) return;
    let entries: string[];
    try {
      entries = await readdir(dir);
    } catch {
      return;
    }
    entries.sort();
    for (const name of entries) {
      if (lines.length >= maxEntries) return;
      if (name === "node_modules" || name === ".git" || name === "dist" || name === "build") continue;
      const p = path.join(dir, name);
      const rel = path.relative(repoRoot, p);
      let isDir = false;
      try {
        const s = await stat(p);
        isDir = s.isDirectory();
      } catch {
        continue;
      }
      const indent = "  ".repeat(depth);
      lines.push(`${indent}${isDir ? "📁 " : "📄 "}${rel}`);
      if (isDir) await walk(p, depth + 1);
    }
  }

  await walk(repoRoot, 0);
  return lines.join("\n");
}
