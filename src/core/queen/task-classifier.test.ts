import { describe, expect, it } from "vitest";
import { classifyTaskPrompt } from "./task-classifier.js";

describe("classifyTaskPrompt", () => {
  it("tags backend and qa for api + test", () => {
    const c = classifyTaskPrompt("Add API endpoint and tests");
    expect(c.tags).toContain("backend");
    expect(c.tags).toContain("qa");
    expect(c.intent).toBe("feature");
  });

  it("detects cross-repo phrasing", () => {
    const c = classifyTaskPrompt("Refactor auth across all client apps");
    expect(c.crossRepo).toBe(true);
  });

  it("classifies bugfix intent", () => {
    const c = classifyTaskPrompt("Fix 500s on webhook retries in staging");
    expect(c.intent).toBe("bugfix");
  });

  it("classifies investigation intent", () => {
    const c = classifyTaskPrompt("Figure out why payouts stall — trace logs");
    expect(c.intent).toBe("investigation");
  });
});
