import { describe, it, expect } from "vitest";
import { getRecordDetails, guessLanguageId } from "../src/lib/reviewRecord.js";

describe("guessLanguageId", () => {
  it("detects C before C++", () => {
    expect(guessLanguageId("#include <stdio.h>\nint main() {}")).toBe("c");
  });

  it("detects C++", () => {
    expect(guessLanguageId("#include <vector>\nstd::vector<int> v;")).toBe("cpp");
  });

  it("detects Python", () => {
    expect(guessLanguageId("def run():\n    pass")).toBe("python");
  });

  it("detects Java", () => {
    expect(guessLanguageId("public class App {}")).toBe("java");
  });

  it("falls back to JavaScript", () => {
    expect(guessLanguageId("const x = 1;")).toBe("javascript");
  });
});

describe("getRecordDetails", () => {
  const base = { created_at: "2026-01-15T10:00:00Z", result: { score: 82, issues: [{}, {}] } };

  it("uses stored language and file name", () => {
    const details = getRecordDetails({ ...base, code: "x", language: "python", file_name: "jobs.py" });
    expect(details).toMatchObject({ lang: "Python", languageId: "python", fileName: "jobs.py", score: 82, findingsCount: 2 });
  });

  it("guesses for old records without stored fields", () => {
    const details = getRecordDetails({ ...base, code: "#include <vector>\nstd::sort(a, b);" });
    expect(details).toMatchObject({ lang: "C++", languageId: "cpp", fileName: "code_review.cpp" });
  });
});
