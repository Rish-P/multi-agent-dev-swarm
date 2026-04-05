export function safeJsonStringify(v: unknown, space = 2): string {
  return JSON.stringify(v, null, space);
}
