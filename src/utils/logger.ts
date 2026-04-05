import chalk from "chalk";

export type LogLevel = "debug" | "info" | "warn" | "error";

const levelOrder: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export function createLogger(min: LogLevel = "info") {
  const minN = levelOrder[min];
  const log = (lvl: LogLevel, msg: string, meta?: Record<string, unknown>) => {
    if (levelOrder[lvl] < minN) return;
    const prefix =
      lvl === "error"
        ? chalk.red("error")
        : lvl === "warn"
          ? chalk.yellow("warn")
          : lvl === "debug"
            ? chalk.gray("debug")
            : chalk.blue("info");
    const extra = meta && Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
    console[lvl === "error" ? "error" : "log"](`${prefix}: ${msg}${extra}`);
  };
  return {
    debug: (m: string, meta?: Record<string, unknown>) => log("debug", m, meta),
    info: (m: string, meta?: Record<string, unknown>) => log("info", m, meta),
    warn: (m: string, meta?: Record<string, unknown>) => log("warn", m, meta),
    error: (m: string, meta?: Record<string, unknown>) => log("error", m, meta),
  };
}
