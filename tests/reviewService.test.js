import { describe, it, expect } from "vitest";
import {
  normalizeReviewResult,
  extractJson,
  parseGeminiError,
  isTransientError,
  analyzeCodeWithGemini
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

  it("uses the numeric status from the SDK error", () => {
    const err = Object.assign(new Error("got status: 503 Service Unavailable"), { status: 503 });
    expect(parseGeminiError(err).status).toBe(503);
    const notFound = Object.assign(new Error('{"error":{"status":"NOT_FOUND"}}'), { status: 404 });
    expect(parseGeminiError(notFound).status).toBe(502);
  });

  it("treats an aborted request as a timeout", () => {
    const err = Object.assign(new Error("This operation was aborted"), { name: "AbortError" });
    expect(parseGeminiError(err).status).toBe(504);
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

describe("analyzeCodeWithGemini retries", () => {
  const okResponse = { text: JSON.stringify({ score: 88, hasImprovements: false, issues: [] }) };
  const busy = () => Object.assign(new Error('{"error":{"code":503,"status":"UNAVAILABLE"}}'), { status: 503 });
  const noSleep = async () => {};

  function fakeClient(responses) {
    const calls = [];
    return {
      calls,
      models: {
        generateContent: async ({ model }) => {
          calls.push(model);
          const next = responses.shift();
          if (next instanceof Error) throw next;
          return next;
        }
      }
    };
  }

  it("retries the primary model after a 503 instead of failing", async () => {
    const client = fakeClient([busy(), okResponse]);
    const result = await analyzeCodeWithGemini("x = 1", "python", { client, sleep: noSleep });
    expect(result.score).toBe(88);
    expect(client.calls).toEqual(["gemini-3.5-flash-lite", "gemini-3.5-flash-lite"]);
  });

  it("moves to the fallback model after two busy responses", async () => {
    const client = fakeClient([busy(), busy(), okResponse]);
    await analyzeCodeWithGemini("x = 1", null, { client, sleep: noSleep });
    expect(client.calls).toEqual(["gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.6-flash"]);
  });

  it("stops immediately on a non-retryable error", async () => {
    const badKey = Object.assign(new Error("API_KEY_INVALID"), { status: 400 });
    const client = fakeClient([badKey, okResponse]);
    await expect(analyzeCodeWithGemini("x = 1", null, { client, sleep: noSleep })).rejects.toMatchObject({ status: 401 });
    expect(client.calls).toHaveLength(1);
  });

  it("gives up with the last error when every attempt is busy", async () => {
    const client = fakeClient([busy(), busy(), busy(), busy(), busy()]);
    await expect(analyzeCodeWithGemini("x = 1", null, { client, sleep: noSleep })).rejects.toMatchObject({ status: 503 });
    expect(client.calls).toHaveLength(5);
  });
});
