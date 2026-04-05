import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import { z } from "zod";
import { SwarmError } from "../utils/errors.js";
import { ensureDir, pathExists, swarmDir } from "../utils/path.js";

const masterConfigSchema = z
  .object({
    version: z.number().int().default(1),
    org_name: z.string().default("local-org"),
    skills: z
      .object({
        org: z.array(z.string()).default([]),
        agents: z.record(z.string()).default({}),
        repos: z.record(z.string()).optional(),
      })
      .strict()
      .default({ org: [], agents: {} }),
    tools: z
      .object({
        shell: z.boolean().default(true),
        git: z.boolean().default(true),
        gcloud: z.boolean().default(false),
      })
      .strict()
      .default({ shell: true, git: true, gcloud: false }),
    approval: z
      .object({
        planning_auto_approve: z.boolean().default(true),
        require_for: z.array(z.string()).default([]),
        execution_gates: z
          .object({
            code_changes: z.boolean().default(true),
            new_dependencies: z.boolean().default(true),
            schema_migrations: z.boolean().default(true),
            service_high_risk: z.boolean().default(true),
          })
          .strict()
          .default({
            code_changes: true,
            new_dependencies: true,
            schema_migrations: true,
            service_high_risk: true,
          }),
      })
      .strict()
      .default({
        planning_auto_approve: true,
        require_for: [],
        execution_gates: {
          code_changes: true,
          new_dependencies: true,
          schema_migrations: true,
          service_high_risk: true,
        },
      }),
    execution: z
      .object({
        max_parallel_agents: z.number().int().positive().default(4),
        default_plan_only: z.boolean().default(false),
        write_execution_reports: z.boolean().default(true),
      })
      .strict()
      .default({
        max_parallel_agents: 4,
        default_plan_only: false,
        write_execution_reports: true,
      }),
  })
  .strict();

export type MasterConfig = z.infer<typeof masterConfigSchema>;

export const defaultMasterConfig = (): MasterConfig =>
  masterConfigSchema.parse({
    version: 1,
    org_name: "local-org",
    skills: {
      org: ["skills/org/master-guardrail.md"],
      agents: {
        backend: "skills/agents/backend.md",
        frontend: "skills/agents/frontend.md",
        qa: "skills/agents/qa.md",
        infra: "skills/agents/infra.md",
        docs: "skills/agents/docs.md",
        release: "skills/agents/release.md",
      },
    },
    tools: { shell: true, git: true, gcloud: false },
    approval: {
      planning_auto_approve: true,
      require_for: [
        "deploy",
        "git-push",
        "git-commit",
        "migration",
        "dependency-install",
        "production-config",
        "gcloud",
        "destructive-fs",
        "service-control",
      ],
      execution_gates: {
        code_changes: true,
        new_dependencies: true,
        schema_migrations: true,
        service_high_risk: true,
      },
    },
    execution: {
      max_parallel_agents: 4,
      default_plan_only: false,
      write_execution_reports: true,
    },
  });

export function configPath(root: string): string {
  return path.join(swarmDir(root), "config.yaml");
}

function normalizeApproval(cfg: MasterConfig): MasterConfig {
  const requireFor = cfg.approval.require_for.map((x) => {
    const l = x.toLowerCase();
    if (l === "dependency-upgrade") return "dependency-install";
    return x;
  });
  return {
    ...cfg,
    approval: {
      ...cfg.approval,
      planning_auto_approve: cfg.approval.planning_auto_approve ?? true,
      require_for: requireFor,
      execution_gates: cfg.approval.execution_gates,
    },
  };
}

export async function loadMasterConfig(root: string): Promise<MasterConfig> {
  const p = configPath(root);
  if (!(await pathExists(p))) {
    throw new SwarmError(`Missing ${p}. Run: swarm init`, "CONFIG_MISSING");
  }
  const raw = await readFile(p, "utf8");
  const data = YAML.parse(raw) ?? {};
  const parsed = masterConfigSchema.safeParse(data);
  if (!parsed.success) {
    throw new SwarmError(`Invalid config: ${parsed.error.message}`, "CONFIG_INVALID", parsed.error);
  }
  return normalizeApproval(parsed.data);
}

export async function saveMasterConfig(root: string, cfg: MasterConfig): Promise<void> {
  await ensureDir(swarmDir(root));
  const p = configPath(root);
  await writeFile(p, YAML.stringify(cfg, { lineWidth: 120 }), "utf8");
}

export async function initMasterConfig(root: string, partial?: Partial<MasterConfig>): Promise<MasterConfig> {
  const base = defaultMasterConfig();
  const merged = masterConfigSchema.parse({ ...base, ...partial });
  await saveMasterConfig(root, merged);
  return merged;
}
