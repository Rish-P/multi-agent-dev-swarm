import chalk from "chalk";
import { safeJsonStringify } from "../../utils/json.js";
import { buildPlanOnly } from "../../core/queen/queen-orchestrator.js";
import { createLogger } from "../../utils/logger.js";

export async function cmdPlan(root: string, prompt: string, repo?: string[]): Promise<void> {
  const log = createLogger();
  if (!prompt?.trim()) {
    log.error("Missing prompt");
    process.exitCode = 1;
    return;
  }
  const plan = await buildPlanOnly(root, prompt, repo);
  console.log(chalk.bold("Execution plan (JSON)"));
  console.log(safeJsonStringify(plan));
}
