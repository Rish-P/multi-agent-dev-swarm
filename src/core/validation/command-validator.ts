import { classifyShellCommand, actionRequiresApproval } from "../queen/approval-gates.js";
import type { MasterConfig } from "../../registry/config-store.js";

export function validateShellCommand(cfg: MasterConfig, command: string) {
  const kinds = classifyShellCommand(command);
  return { kinds, requiresApproval: actionRequiresApproval(cfg, kinds) };
}
