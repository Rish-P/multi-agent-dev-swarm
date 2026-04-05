import { z } from "zod";
import { agentTypeSchema } from "./agent-task.js";

export const taskIntentSchema = z.enum(["feature", "bugfix", "investigation", "chore", "docs", "general"]);

export type TaskIntentModel = z.infer<typeof taskIntentSchema>;

export const planStepSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    detail: z.string(),
    repos: z.array(z.string()),
    suggestedAgents: z.array(agentTypeSchema),
    dependsOn: z.array(z.string()).optional(),
  })
  .strict();

export type PlanStep = z.infer<typeof planStepSchema>;

export const executionPlanSchema = z
  .object({
    objective: z.string(),
    interpretedObjective: z.string(),
    selectedRepoIds: z.array(z.string()),
    classification: z
      .object({
        tags: z.array(z.string()),
        crossRepo: z.boolean(),
        riskHints: z.array(z.string()),
        intent: taskIntentSchema,
      })
      .strict(),
    repoSelectionNotes: z.array(z.string()).optional(),
    steps: z.array(planStepSchema),
    notes: z.array(z.string()).optional(),
  })
  .strict();

export type ExecutionPlan = z.infer<typeof executionPlanSchema>;
