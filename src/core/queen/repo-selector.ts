import type { RepoConfig } from "../../models/repo-config.js";
import type { TaskClassification } from "./task-classifier.js";

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function uniqRepos(rs: RepoConfig[]): RepoConfig[] {
  const seen = new Set<string>();
  const out: RepoConfig[] = [];
  for (const r of rs) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    out.push(r);
  }
  return out;
}

function expandIntegrationNeighborhood(selected: RepoConfig[], pool: RepoConfig[]): RepoConfig[] {
  const byId = new Map(pool.map((r) => [r.id, r]));
  const out = new Set(selected.map((r) => r.id));
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of [...out]) {
      const r = byId.get(id);
      const deps = r?.integrations?.depends_on ?? [];
      for (const d of deps) {
        if (byId.has(d) && !out.has(d)) {
          out.add(d);
          changed = true;
        }
      }
      for (const other of pool) {
        const od = other.integrations?.depends_on ?? [];
        if (od.includes(id) && !out.has(other.id)) {
          out.add(other.id);
          changed = true;
        }
      }
    }
  }
  return [...out].map((id) => byId.get(id)!).filter(Boolean);
}

export type RepoSelectionResult = {
  repos: RepoConfig[];
  notes: string[];
};

export function selectRelevantRepos(
  prompt: string,
  repos: RepoConfig[],
  classification: TaskClassification,
  filterIds?: string[],
): RepoSelectionResult {
  const p = prompt.toLowerCase();
  const tokens = tokenize(prompt);
  const byFilter = filterIds?.length ? repos.filter((r) => filterIds.includes(r.id)) : repos;
  const notes: string[] = [];

  const scored = byFilter.map((r) => {
    let score = 0;
    if (p.includes(r.id.toLowerCase())) score += 10;
    if (p.includes(r.name.toLowerCase())) score += 8;
    for (const t of tokenize(r.name)) {
      if (t.length < 3) continue;
      if (p.includes(t)) score += 2;
    }
    for (const fw of r.frameworks) {
      const f = fw.toLowerCase();
      if (p.includes(f)) score += 3;
    }
    for (const lang of r.languages) {
      const l = lang.toLowerCase();
      if (p.includes(l)) score += 2;
    }
    if (r.domain?.summary) {
      for (const tok of tokenize(r.domain.summary)) {
        if (tok.length < 4) continue;
        if (tokens.includes(tok)) score += 2;
      }
    }
    return { r, score };
  });

  const max = Math.max(0, ...scored.map((x) => x.score));
  const threshold = max >= 4 ? Math.max(2, max - 2) : max > 0 ? 1 : 0;
  const overThreshold = scored.filter((x) => x.score >= threshold).sort((a, b) => b.score - a.score);

  const wide = classification.intent === "bugfix" || classification.intent === "investigation";

  let chosen: RepoConfig[] = overThreshold.map((x) => x.r);

  if (wide) {
    if (!chosen.length) {
      notes.push(
        "Repo selection (bug/investigation): no strong lexical match — including all repos in scope for triage.",
      );
      chosen = uniqRepos(byFilter);
    } else if (max < 2 && byFilter.length <= 12) {
      notes.push(
        "Repo selection (bug/investigation): weak match — broadening to all repos in scope to surface integration suspects.",
      );
      chosen = uniqRepos(byFilter);
    } else if (max < 4) {
      const broader = scored
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .map((x) => x.r);
      if (broader.length) {
        notes.push(
          `Repo selection (bug/investigation): broadened to ${broader.length} candidate repo(s) (score>0) plus integration neighbors.`,
        );
        chosen = broader;
      }
    }
  }

  if (!chosen.length && filterIds?.length) {
    notes.push("Repo filter applied; no scored match inside filter — using filtered list as-is.");
    chosen = byFilter;
  }

  if (!chosen.length) {
    notes.push("No repo id/name match — using full registry for a rough multi-repo plan.");
    chosen = uniqRepos(byFilter);
  }

  const expanded = expandIntegrationNeighborhood(chosen, byFilter);
  if (expanded.length > chosen.length) {
    notes.push(
      `Included ${expanded.length - chosen.length} additional repo(s) via depends_on / reverse depends_on edges.`,
    );
  }

  return { repos: uniqRepos(expanded), notes };
}
