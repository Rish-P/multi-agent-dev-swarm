import { z } from "zod";
import { agentTypeSchema } from "./agent-task.js";

export const commandRunResultSchema = z
  .object({
    cwd: z.string(),
    command: z.string(),
    exitCode: z.number().nullable(),
    stdout: z.string().optional(),
    stderr: z.string().optional(),
    skipped: z.boolean().optional(),
    reason: z.string().optional(),
  })
  .strict();

export type CommandRunResult = z.infer<typeof commandRunResultSchema>;

export const approvalChecklistItemSchema = z
  .object({
    category: z.string(),
    summary: z.string(),
    requiresHumanApproval: z.boolean(),
  })
  .strict();

export type ApprovalChecklistItem = z.infer<typeof approvalChecklistItemSchema>;

export const executionReportSchema = z
  .object({
    runId: z.string(),
    objective: z.string(),
    interpretedObjective: z.string(),
    reposTouched: z.array(z.string()),
    agentsUsed: z.array(agentTypeSchema),
    plan: z.array(z.string()),
    filesChanged: z.array(z.string()),
    commandsRun: z.array(commandRunResultSchema),
    validationResults: z.array(
      z.object({ label: z.string(), status: z.string(), detail: z.string().optional() }).strict(),
    ),
    risks: z.array(z.string()),
    nextSteps: z.array(z.string()),
    blocked: z.boolean().optional(),
    blockReason: z.string().optional(),
    planningAutoApproved: z.boolean().optional(),
    approvalChecklist: z.array(approvalChecklistItemSchema).optional(),
  })
  .strict();

export type ExecutionReport = z.infer<typeof executionReportSchema>;
