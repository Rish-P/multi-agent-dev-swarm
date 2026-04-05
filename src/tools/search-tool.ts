import { execa } from "execa";
import { SwarmError } from "../utils/errors.js";

export async function ripgrepSimple(cwd: string, pattern: string, maxLines = 200): Promise<string> {
  try {
    const r = await execa("rg", ["--line-number", "--max-count", String(maxLines), pattern, "."], {
      cwd,
      reject: false,
    });
    if (r.exitCode !== 0 && r.exitCode !== 1) {
      return `(rg failed) ${r.stderr}`;
    }
    return String(r.stdout || "").trim() || "(no matches)";
  } catch (e) {
    throw new SwarmError("ripgrep (rg) not available or failed", "RG_FAILED", e);
  }
}
