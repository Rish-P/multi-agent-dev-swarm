import chalk from "chalk";
import { runQueenTask } from "../../core/queen/queen-orchestrator.js";
import { createLogger } from "../../utils/logger.js";

export async function cmdTaskRun(
  root: string,
  opts: {
    prompt: string;
    repo?: string[];
    planOnly?: boolean;
    dryRun?: boolean;
    runValidations?: boolean;
    maxParallelAgents?: number;
    approve?: boolean;
  },
): Promise<void> {
  const log = createLogger();
  if (!opts.prompt?.trim()) {
    log.error("Missing --prompt");
    process.exitCode = 1;
    return;
  }
  const prev = process.env.SWARM_APPROVE;
  if (opts.approve) process.env.SWARM_APPROVE = "1";
  try {
    const out = await runQueenTask({
      root,
      prompt: opts.prompt,
      repoFilter: opts.repo,
      planOnly: !!opts.planOnly,
      dryRun: !!opts.dryRun,
      runValidations: !!opts.runValidations,
      maxParallelAgents: opts.maxParallelAgents ?? 4,
      shellApproved: !!opts.approve,
    });
    log.info(`Run ${out.runId}`);
    console.log(chalk.gray(out.runDir));
    console.log(chalk.bold("Report:"), out.reportPath);
    console.log(chalk.bold("Approval:"), out.approvalPath);
  } finally {
    if (prev === undefined) delete process.env.SWARM_APPROVE;
    else process.env.SWARM_APPROVE = prev;
  }
}
