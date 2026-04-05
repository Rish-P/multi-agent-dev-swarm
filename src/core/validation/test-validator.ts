/** Interprets command results; v1 uses execution-report validation rows. */
export function summarizeTestStatus(exitCode: number | null, skipped?: boolean): string {
  if (skipped) return "skipped";
  if (exitCode === 0) return "passed";
  if (exitCode === null) return "unknown";
  return "failed";
}
