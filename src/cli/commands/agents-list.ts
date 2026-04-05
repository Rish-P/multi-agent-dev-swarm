import chalk from "chalk";
import { AGENT_REGISTRY } from "../../core/agents/base-agent.js";

export function cmdAgentsList(): void {
  for (const a of AGENT_REGISTRY) {
    console.log(`${chalk.bold(a.type)} — ${a.label}`);
    console.log(chalk.gray(`  ${a.description}`));
  }
}
