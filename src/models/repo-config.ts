import { z } from "zod";

export const repoKindSchema = z.enum([
  "backend",
  "frontend",
  "mobile",
  "infra",
  "shared-lib",
  "fullstack",
  "docs",
  "other",
]);

export type RepoKind = z.infer<typeof repoKindSchema>;

export const repoCommandsSchema = z
  .object({
    install: z.string().optional(),
    dev: z.string().optional(),
    lint: z.string().optional(),
    typecheck: z.string().optional(),
    test: z.string().optional(),
    build: z.string().optional(),
  })
  .strict();

export const repoConfigSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    path: z.string().min(1),
    kind: repoKindSchema,
    languages: z.array(z.string()).default([]),
    frameworks: z.array(z.string()).default([]),
    package_manager: z.string().optional(),
    commands: repoCommandsSchema.default({}),
    entrypoints: z.array(z.string()).default([]),
    domain: z
      .object({
        summary: z.string().optional(),
        entities: z.array(z.string()).optional(),
      })
      .strict()
      .optional(),
    architecture: z
      .object({
        style: z.string().optional(),
        patterns: z.array(z.string()).optional(),
      })
      .strict()
      .optional(),
    conventions: z.record(z.unknown()).optional(),
    integrations: z
      .object({
        depends_on: z.array(z.string()).optional(),
        external: z.array(z.string()).optional(),
      })
      .strict()
      .optional(),
    deployment: z
      .object({
        environment: z.string().optional(),
        targets: z.array(z.string()).optional(),
        gcp_project: z.string().optional(),
      })
      .strict()
      .optional(),
    approval: z
      .object({
        require_for: z.array(z.string()).optional(),
      })
      .strict()
      .optional(),
    notes: z.array(z.string()).optional(),
    skill_path: z.string().optional(),
  })
  .strict();

export type RepoConfig = z.infer<typeof repoConfigSchema>;
