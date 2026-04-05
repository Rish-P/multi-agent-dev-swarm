import type { MasterConfig } from "../../registry/config-store.js";

/** Categories used in master `approval.require_for` and shell classification. */
export type RiskyActionKind =
  | "deploy"
  | "git-push"
  | "git-commit"
  | "migration"
  | "dependency-install"
  | "production-config"
  | "gcloud"
  | "destructive-fs"
  | "service-control"
  | "shell";

const KEYWORDS: Record<Exclude<RiskyActionKind, "dependency-install" | "shell">, string[]> = {
  deploy: ["deploy", "kubectl apply", "terraform apply", "pulumi up", "gcloud run deploy"],
  "git-push": ["git push", "gh pr create", "glab mr create"],
  "git-commit": ["git commit"],
  migration: [
    "prisma migrate",
    "typeorm migration:run",
    "flyway",
    "liquibase",
    "alembic upgrade",
    "db:migrate",
    "knex migrate",
  ],
  "production-config": ["production", "prod.", "prod ", "PROD_"],
  gcloud: ["gcloud "],
  "destructive-fs": ["rm -rf", "rimraf", "shred ", "mkfs"],
  "service-control": [
    "kubectl rollout",
    "kubectl delete",
    "systemctl ",
    "service ",
    "docker compose down",
    "docker-compose down",
  ],
};

/** True when the command likely adds or changes declared dependencies (not lockfile-only install). */
export function matchesDependencyInstall(cmd: string): boolean {
  const c = cmd.toLowerCase().trim();
  if (/\bpnpm\s+add\b/.test(c)) return true;
  if (/\byarn\s+add\b/.test(c)) return true;
  if (/\byarn\s+upgrade\b/.test(c)) return true;
  if (/\bnpm\s+install\s+[-@a-z0-9/@._]/.test(c)) return true;
  if (/\bnpm\s+i\s+[-@a-z0-9/@._]/.test(c)) return true;
  if (/\bpip3?\s+install\b/.test(c)) return true;
  if (/\bcargo\s+add\b/.test(c)) return true;
  if (/\bcomposer\s+require\b/.test(c)) return true;
  if (/\bgo\s+get\s+/.test(c)) return true;
  if (/\bgem\s+install\b/.test(c)) return true;
  if (/\bnuget\s+install\b/.test(c)) return true;
  return false;
}

export function classifyShellCommand(cmd: string): RiskyActionKind[] {
  const c = cmd.toLowerCase();
  const hits: RiskyActionKind[] = [];

  if (matchesDependencyInstall(cmd)) hits.push("dependency-install");

  (Object.keys(KEYWORDS) as (keyof typeof KEYWORDS)[]).forEach((k) => {
    for (const kw of KEYWORDS[k]) {
      if (kw && c.includes(kw.toLowerCase())) {
        hits.push(k);
        return;
      }
    }
  });

  if (!hits.length) hits.push("shell");
  return hits;
}

export function actionRequiresApproval(cfg: MasterConfig, kinds: RiskyActionKind[]): boolean {
  const required = new Set(cfg.approval.require_for.map((x) => x.toLowerCase()));
  for (const k of kinds) {
    if (required.has(k)) return true;
    if (k === "dependency-install" && required.has("dependency-upgrade")) return true;
  }
  return false;
}

export function mergeRepoApproval(repoRequire: string[] | undefined, cfg: MasterConfig): Set<string> {
  const s = new Set(cfg.approval.require_for.map((x) => x.toLowerCase()));
  for (const x of repoRequire ?? []) s.add(x.toLowerCase());
  return s;
}
