export class SwarmError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "SwarmError";
  }
}

export function isSwarmError(e: unknown): e is SwarmError {
  return e instanceof SwarmError;
}
