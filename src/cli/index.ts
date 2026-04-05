#!/usr/bin/env node
import { Command } from "commander";
import path from "node:path";
import { cmdInit, cmdInitNonInteractive } from "./commands/init.js";
import { cmdRepoAdd } from "./commands/repo-add.js";
import { cmdRepoList } from "./commands/repo-list.js";
import { cmdRepoEdit } from "./commands/repo-edit.js";
import { cmdTaskRun } from "./commands/task-run.js";
import { cmdPlan } from "./commands/plan.js";
import { cmdAgentsList } from "./commands/agents-list.js";
import { cmdSkillAdd } from "./commands/skill-add.js";
import { cmdSkillValidate } from "./commands/skill-validate.js";
import { cmdDoctor } from "./commands/doctor.js";
import { cmdStatus } from "./commands/status.js";

function resolveRoot(cwd: string, opt?: string): string {
  return path.resolve(opt ?? cwd);
}

const program = new Command();
program.name("swarm").description("Multi-repo agentic swarm orchestration CLI").version("0.1.0");

program
  .command("init")
  .description("Interactive setup: .swarm/, config, directories")
  .option("--yes", "non-interactive defaults")
  .action(async (opts) => {
    const root = resolveRoot(process.cwd());
    if (opts.yes) await cmdInitNonInteractive(root);
    else await cmdInit(root);
  });

const repoCmd = new Command("repo").description("Manage registered repositories");
repoCmd
  .command("add")
  .description("Interactive repo registration")
  .action(async () => {
    await cmdRepoAdd(resolveRoot(process.cwd()));
  });
repoCmd
  .command("list")
  .description("List registered repos")
  .action(async () => {
    await cmdRepoList(resolveRoot(process.cwd()));
  });
repoCmd
  .command("edit")
  .description("Edit a repo YAML")
  .argument("[repoId]", "repo id")
  .action(async (repoId: string | undefined) => {
    await cmdRepoEdit(resolveRoot(process.cwd()), repoId);
  });
program.addCommand(repoCmd);

const taskCmd = new Command("task").description("Queen task commands");
taskCmd
  .command("run")
  .description("Run orchestration for a prompt (writes .swarm/runs/<id>/)")
  .requiredOption("--prompt <text>", "Task prompt")
  .option("--repo <id...>", "Limit to repo ids")
  .option("--plan-only", "Skip git introspection and validations")
  .option("--dry-run", "Skip executing shell commands")
  .option("--run-validations", "Run lint/typecheck/test where configured")
  .option("--max-parallel-agents <n>", "Planner hint for parallelism", "4")
  .option(
    "--approve",
    "Allow gated shell commands in this process (sets SWARM_APPROVE=1). Planning never prompts; use only when you intend risky shell.",
  )
  .action(async (opts) => {
    await cmdTaskRun(resolveRoot(process.cwd()), {
      prompt: opts.prompt,
      repo: opts.repo,
      planOnly: opts.planOnly,
      dryRun: opts.dryRun,
      runValidations: opts.runValidations,
      maxParallelAgents: Number(opts.maxParallelAgents),
      approve: opts.approve,
    });
  });
program.addCommand(taskCmd);

program
  .command("plan")
  .description("Print execution plan JSON (no run folder)")
  .argument("<prompt>", "Task prompt")
  .option("--repo <id...>", "Limit to repo ids")
  .action(async (prompt: string, opts) => {
    await cmdPlan(resolveRoot(process.cwd()), prompt, opts.repo);
  });

const agentsCmd = new Command("agents").description("Agent types");
agentsCmd
  .command("list")
  .description("List built-in agent types")
  .action(() => {
    cmdAgentsList();
  });
program.addCommand(agentsCmd);

const skillCmd = new Command("skill").description("Skills");
skillCmd
  .command("add")
  .description("Copy a template into skills/")
  .action(async () => {
    await cmdSkillAdd(resolveRoot(process.cwd()));
  });
skillCmd
  .command("validate")
  .description("Validate configured skill files exist and parse")
  .action(async () => {
    await cmdSkillValidate(resolveRoot(process.cwd()));
  });
program.addCommand(skillCmd);

program
  .command("doctor")
  .description("Check toolchain and repo paths")
  .action(async () => {
    await cmdDoctor(resolveRoot(process.cwd()));
  });

program
  .command("status")
  .description("Show registry and run counts")
  .action(async () => {
    await cmdStatus(resolveRoot(process.cwd()));
  });

await program.parseAsync(process.argv);
