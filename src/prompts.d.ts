declare module "prompts" {
  export type PromptObject = Record<string, unknown> & { name: string; type: string };
  export default function prompts(
    questions: PromptObject | PromptObject[],
    options?: { onCancel?: () => void },
  ): Promise<Record<string, unknown>>;
}
