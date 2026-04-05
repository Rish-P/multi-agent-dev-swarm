import { z } from "zod";

export const agentTypeSchema = z.enum([
  "backend",
  "frontend",
  "qa",
  "infra",
  "docs",
  "release",
  "refactor",
  "triage",
]);

export type AgentType = z.infer<typeof agentTypeSchema>;

export const workerTaskSchema = z
  .object({
    id: z.string(),
    agentType: agentTypeSchema,
    objective: z.string(),
    repos: z.array(z.string()),
    allowedPaths: z.array(z.string()),
    inheritedSkills: z.array(z.string()),
    constraints: z.array(z.string()),
    validationCommands: z.array(z.string()).optional(),
    dependencies: z.array(z.string()).optional(),
  })
  .strict();

export type WorkerTask = z.infer<typeof workerTaskSchema>;

export const agentDescriptorSchema = z
  .object({
    type: agentTypeSchema,
    label: z.string(),
    description: z.string(),
    defaultSkillKey: z.string(),
  })
  .strict();

export type AgentDescriptor = z.infer<typeof agentDescriptorSchema>;
