import { readFile } from "node:fs/promises";
import path from "node:path";
import type { SkillSections } from "../models/skill.js";
import { loadedSkillSchema, type LoadedSkill } from "../models/skill.js";
import { SwarmError } from "../utils/errors.js";
import { pathExists } from "../utils/path.js";

const SECTION_MAP: Record<string, keyof SkillSections> = {
  purpose: "purpose",
  "core rules": "coreRules",
  "coding preferences": "codingPreferences",
  "anti-patterns": "antiPatterns",
  "anti patterns": "antiPatterns",
  "validation checklist": "validationChecklist",
  "output style": "outputStyle",
  "escalation rules": "escalationRules",
};

function slugifyHeader(h: string): string {
  return h.trim().toLowerCase().replace(/\s+/g, " ");
}

export function parseSkillMarkdown(raw: string): SkillSections {
  const sections: SkillSections = {};
  const lines = raw.split(/\r?\n/);
  let currentKey: keyof SkillSections | undefined;
  const buf: string[] = [];

  const flush = () => {
    if (!currentKey) return;
    const text = buf.join("\n").trim();
    if (text) sections[currentKey] = text;
    buf.length = 0;
  };

  for (const line of lines) {
    const m = /^##\s+(.+)$/.exec(line);
    if (m) {
      flush();
      const mapped = SECTION_MAP[slugifyHeader(m[1] ?? "")];
      currentKey = mapped;
      continue;
    }
    if (currentKey) buf.push(line);
  }
  flush();
  return sections;
}

export async function loadSkillFromPath(absPath: string, root: string): Promise<LoadedSkill> {
  const resolved = path.isAbsolute(absPath) ? absPath : path.join(root, absPath);
  if (!(await pathExists(resolved))) {
    throw new SwarmError(`Skill not found: ${resolved}`, "SKILL_MISSING");
  }
  const raw = await readFile(resolved, "utf8");
  const sections = parseSkillMarkdown(raw);
  return loadedSkillSchema.parse({ path: resolved, raw, sections });
}

export async function loadSkills(paths: string[], root: string): Promise<LoadedSkill[]> {
  const out: LoadedSkill[] = [];
  for (const p of paths) {
    if (!p) continue;
    out.push(await loadSkillFromPath(p, root));
  }
  return out;
}
