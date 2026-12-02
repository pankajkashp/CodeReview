import { describe, it, expect } from "vitest";
import {
  normalizeReviewResult,
  extractJson,
  parseGeminiError,
  isTransientError
} from "../reviewService.js";

describe("extractJson", () => {
  it("parses plain JSON", () => {
    expect(extractJson('{"score": 90}')).toEqual({ score: 90 });
  });

  it("extracts JSON wrapped in extra text", () => {
    expect(extractJson('Here you go:\n{"score": 70}\nThanks')).toEqual({ score: 70 });
  });

  it("throws on text without JSON", () => {
    expect(() => extractJson("no json here")).toThrow("Gemini returned invalid JSON");
  });
});

describe("normalizeReviewResult", () => {
  it("clamps score to 0-100", () => {
    expect(normalizeReviewResult({ score: 150 }).score).toBe(100);
    expect(normalizeReviewResult({ score: -5 }).score).toBe(0);
    expect(normalizeReviewResult({ score: "abc" }).score).toBe(0);
  });

  it("keeps original code when there are no improvements", () => {
    const result = normalizeReviewResult(
      { hasImprovements: false, improvedCode: "rewritten();" },
      "original();"
    );
    expect(result.improvedCode).toBe("original();");
  });

  it("uses improved code when improvements exist", () => {
    const result = normalizeReviewResult(
      { hasImprovements: true, improvedCode: "better();" },
      "original();"
    );
    expect(result.improvedCode).toBe("better();");
  });

  it("fills safe defaults for malformed issues", () => {
    const result = normalizeReviewResult({ issues: [{ title: 5 }] });
    expect(result.issues[0]).toEqual({
      title: "Observation",
      lineRange: "",
      why: "",
      suggestion: "",
      before: "",
      after: ""
    });
  });
});

describe("parseGeminiError", () => {
  it("maps quota errors to 429", () => {
    expect(parseGeminiError(new Error("[429 Too Many Requests] RESOURCE_EXHAUSTED")).status).toBe(429);
  });

  it("maps model not found to 502, not 401", () => {
    expect(parseGeminiError(new Error("[404 Not Found] models/x is not found")).status).toBe(502);
  });

  it("maps invalid API key to 401", () => {
    expect(parseGeminiError(new Error("API_KEY_INVALID")).status).toBe(401);
  });

  it("maps timeouts to 504", () => {
    const err = Object.assign(new Error("took too long"), { status: 504 });
    expect(parseGeminiError(err).status).toBe(504);
  });
});

describe("isTransientError", () => {
  it("retries only on transient statuses", () => {
    expect(isTransientError({ status: 503 })).toBe(true);
    expect(isTransientError({ status: 500 })).toBe(true);
    expect(isTransientError({ status: 401 })).toBe(false);
    expect(isTransientError({ status: 400 })).toBe(false);
  });
});
