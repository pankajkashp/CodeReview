import { GoogleGenAI, Type } from "@google/genai";
import process from "node:process";

export const REVIEW_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "Code quality score between 0 and 100. Optimal, clean code scores 90-100."
    },
    summary: {
      type: Type.STRING,
      description: "Concise summary of code quality and key findings in 1-2 natural sentences."
    },
    hasImprovements: {
      type: Type.BOOLEAN,
      description: "True ONLY if meaningful improvements or bug fixes exist. False if code is already correct and reasonably efficient."
    },
    patternDetected: {
      type: Type.STRING,
      description: "Algorithmic pattern or structure identified (e.g. 'Hash Map / Single Pass', 'Two Pointers')."
    },
    whyBetter: {
      type: Type.STRING,
      description: "Concise 1-2 sentences explaining why the change improves performance/correctness, or why the current solution is already optimal."
    },
    oldTimeComplexity: { type: Type.STRING },
    newTimeComplexity: { type: Type.STRING },
    oldSpaceComplexity: { type: Type.STRING },
    newSpaceComplexity: { type: Type.STRING },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "1-3 concise strengths of the submitted code."
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          lineRange: { type: Type.STRING, description: "Relevant line numbers, e.g. 'lines 2-4' or 'line 5'." },
          why: { type: Type.STRING, description: "Why this is an issue (1 concise sentence)." },
          suggestion: { type: Type.STRING, description: "Specific actionable fix (1-2 sentences)." },
          before: { type: Type.STRING, description: "Exact snippet from original code." },
          after: { type: Type.STRING, description: "Exact replacement snippet." }
        },
        required: ["title", "lineRange", "why", "suggestion"]
      },
      description: "Meaningful issues found, ordered by priority (bugs > security > performance > edge cases > clarity). Empty array if none."
    },
    missedEdgeCases: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Specific realistic edge cases not handled. Empty array if none."
    },
    improvedCode: {
      type: Type.STRING,
      description: "Full optimized code ONLY when hasImprovements is true. If hasImprovements is false, return empty string ''."
    }
  },
  required: [
    "score",
    "summary",
    "hasImprovements",
    "patternDetected",
    "whyBetter",
    "oldTimeComplexity",
    "newTimeComplexity",
    "oldSpaceComplexity",
    "newSpaceComplexity",
    "strengths",
    "issues",
    "missedEdgeCases",
    "improvedCode"
  ]
};

export function normalizeReviewResult(result, originalCode = "") {
  const score = Number.isFinite(Number(result.score))
    ? Math.max(0, Math.min(100, Math.round(Number(result.score))))
    : 0;

  const hasImprovements = Boolean(result.hasImprovements);
  const summary = typeof result.summary === "string" ? result.summary.trim() : "";
  const patternDetected = typeof result.patternDetected === "string" && result.patternDetected.trim()
    ? result.patternDetected.trim()
    : "Linear / Direct";
  const whyBetter = typeof result.whyBetter === "string" ? result.whyBetter.trim() : "";

  const oldTimeComplexity = typeof result.oldTimeComplexity === "string" ? result.oldTimeComplexity : "Unknown";
  const newTimeComplexity = typeof result.newTimeComplexity === "string" ? result.newTimeComplexity : oldTimeComplexity;
  const oldSpaceComplexity = typeof result.oldSpaceComplexity === "string" ? result.oldSpaceComplexity : "Unknown";
  const newSpaceComplexity = typeof result.newSpaceComplexity === "string" ? result.newSpaceComplexity : oldSpaceComplexity;

  const strengths = Array.isArray(result.strengths) ? result.strengths.map(String) : [];
  const missedEdgeCases = Array.isArray(result.missedEdgeCases) ? result.missedEdgeCases.map(String) : [];

  const rawIssues = Array.isArray(result.issues) ? result.issues : [];
  const issues = rawIssues.map((issue) => ({
    title: typeof issue.title === "string" ? issue.title : "Observation",
    lineRange: typeof issue.lineRange === "string" ? issue.lineRange : "",
    why: typeof issue.why === "string" ? issue.why : "",
    suggestion: typeof issue.suggestion === "string" ? issue.suggestion : "",
    before: typeof issue.before === "string" ? issue.before : "",
    after: typeof issue.after === "string" ? issue.after : ""
  }));

  // Conditional improvedCode: if no improvements exist or string is empty, preserve originalCode exactly
  const rawImproved = typeof result.improvedCode === "string" ? result.improvedCode.trim() : "";
  const improvedCode = (hasImprovements && rawImproved) ? result.improvedCode : originalCode;

  // Backward compatibility mappings for existing frontend components
  const errors = issues.map((i) => (i.lineRange ? `[${i.lineRange}] ` : "") + `${i.title}: ${i.why}`);
  const optimization = issues.length > 0
    ? issues.map((i) => `${i.title}: ${i.suggestion}`)
    : (whyBetter ? [whyBetter] : []);

  return {
    score,
    summary,
    hasImprovements,
    patternDetected,
    whyBetter,
    strengths,
    issues,
    missedEdgeCases,
    improvedCode,

    oldTimeComplexity,
    newTimeComplexity,
    oldSpaceComplexity,
    newSpaceComplexity,

    // Legacy fields mapped seamlessly:
    errors,
    optimization,
    whyItWorks: whyBetter || summary,
    patternExplanation: patternDetected,
    interviewIntuition: summary,
    beginnerFriendlyNote: whyBetter || summary,
    codingMistakes: issues.length > 0 ? issues[0].title : "No critical mistakes found.",
    namingIssues: issues.find((i) => /naming|identifier|variable name/i.test(i.title))?.title || "",
    scalabilityNotes: whyBetter || "",
    readabilityScore: Math.max(40, Math.min(100, Math.round(score * 0.95))),
    maintainabilityScore: Math.max(40, Math.min(100, Math.round(score * 0.92))),
    isAnalyzable: true,
    triageNote: ""
  };
}

export function extractJson(text) {
  const trimmed = String(text || "").trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }

    throw new Error("Gemini returned invalid JSON");
  }
}

export function parseGeminiError(err) {
  const msg = err?.message || String(err);
  const code = typeof err?.status === "number" ? err.status : null;
  let status = 500;
  let cleanMessage = "Gemini analysis failed.";

  if (code === 504 || err?.name === "AbortError" || msg.includes("too long") || msg.includes("timeout") || msg.includes("504")) {
    status = 504;
    cleanMessage = "The review took too long to complete. Try a smaller code sample.";
  } else if (code === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota")) {
    status = 429;
    cleanMessage = "AI review quota is temporarily unavailable. Please try again later.";
  } else if (code === 503 || msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("high demand") || msg.includes("overloaded")) {
    status = 503;
    cleanMessage = "The review service is temporarily unavailable. Please try again shortly.";
  } else if (code === 500 || code === 502 || msg.includes("500") || msg.includes("502") || msg.includes("fetch failed")) {
    status = 502;
    cleanMessage = "Temporary network error communicating with review service. Please try again.";
  } else if (code === 404 || msg.includes("404") || /not[ _]found/i.test(msg)) {
    status = 502;
    cleanMessage = "The review model is currently unavailable. Please try again shortly.";
  } else if (code === 401 || msg.includes("401") || msg.includes("API_KEY_INVALID")) {
    status = 401;
    cleanMessage = "Invalid or unconfigured AI service credentials.";
  } else if (code === 403 || msg.includes("403") || msg.includes("PERMISSION_DENIED")) {
    status = 403;
    cleanMessage = "Permission denied for AI service.";
  } else if (code === 400 || msg.includes("400") || msg.includes("INVALID_ARGUMENT")) {
    status = 400;
    cleanMessage = "Invalid input or code format for review.";
  } else {
    cleanMessage = msg.slice(0, 200);
  }

  const error = new Error(cleanMessage);
  error.status = status;
  error.originalMessage = msg;
  return error;
}

const TRANSIENT_STATUSES = [429, 500, 502, 503, 504];

export function isTransientError(parsedError) {
  return TRANSIENT_STATUSES.includes(parsedError?.status);
}

export const SYSTEM_INSTRUCTION = `You are a senior software architect doing a pragmatic, focused code review.
CORE PHILOSOPHY: Make the SMALLEST MEANINGFUL improvement. Never rewrite good code.

SCORING (0 to 100):
- 90 to 100: Code is already correct and reasonably efficient.
- 60 to 85: Code has a meaningful algorithmic bottleneck or noticeable edge-case gap.
- Below 60: Code has a breaking bug, crash, syntax error, or severe security flaw.

REVIEW PRIORITIES (Order of importance):
1. Correctness bugs, off-by-one errors, and runtime crashes.
2. Security vulnerabilities and unsafe handling.
3. Genuine algorithmic bottlenecks (e.g. O(n²) where O(n) is achievable).
4. Critical, realistic edge cases.
5. Code clarity and maintainability.
Do NOT report trivial stylistic preferences, semicolon choices, or micro-optimizations.

CONDITIONAL IMPROVED CODE:
- If the code is already correct and reasonably efficient:
  * set hasImprovements to false
  * set improvedCode to empty string ""
  * set newTimeComplexity and newSpaceComplexity identical to old complexities
  * Do NOT rewrite the code.
- If a genuine algorithmic improvement or bug fix exists:
  * set hasImprovements to true
  * set improvedCode to the user's ORIGINAL code with ONLY the necessary fix applied
  * Preserve original indentation, structure, and variable names where reasonable
  * NEVER claim a complexity improvement (e.g. O(n²) -> O(n)) unless the code change genuinely causes that improvement. Never manufacture complexity claims.

CONCISENESS:
- Write natural, concise explanations (1-2 clear sentences). Avoid academic jargon, fluff, and robotic filler.
- Each issue must identify exact lineRange, what is wrong, why it matters, and a concrete suggestion. Provide exact before/after snippets when applicable.
- Strengths: maximum 1-3 concise points.
- MissedEdgeCases: only realistic, relevant edge cases.

CRITICAL CODE PRESERVATION:
- Never run destructive formatting on code. Preserve multiline formatting, newlines, and original indentation depth.`;

const REVIEW_DEADLINE_MS = 50000;
const ATTEMPT_TIMEOUT_MS = 20000;
const MIN_ATTEMPT_MS = 3000;
const RETRY_DELAYS_MS = [0, 600, 1200, 2000, 3000];

export function buildAttemptPlan(primary, fallback) {
  return [primary, primary, fallback, primary, fallback];
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function analyzeCodeWithGemini(code, language = null, deps = {}) {
  const reqStart = Date.now();
  const apiKey = process.env.GEMINI_API_KEY;

  if (!deps.client && !apiKey) {
    const err = new Error("GEMINI_API_KEY is not configured on the server.");
    err.status = 401;
    throw err;
  }

  const PRIMARY_MODEL = process.env.GEMINI_PRIMARY_MODEL || "gemini-3.5-flash-lite";
  const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.6-flash";
  const ai = deps.client || new GoogleGenAI({ apiKey });
  const sleep = deps.sleep || wait;
  const deadlineMs = deps.deadlineMs ?? REVIEW_DEADLINE_MS;

  const languageLine = language ? `Language: ${language}\n` : "";
  const prompt = `${languageLine}Review the following code:\n\n${code}`;

  const plan = buildAttemptPlan(PRIMARY_MODEL, FALLBACK_MODEL);
  let lastError = null;

  for (let attempt = 0; attempt < plan.length; attempt++) {
    if (attempt > 0) await sleep(RETRY_DELAYS_MS[attempt]);

    const remainingMs = deadlineMs - (Date.now() - reqStart);
    if (remainingMs < MIN_ATTEMPT_MS) break;

    const currentModel = plan[attempt];
    const timeoutMs = Math.min(ATTEMPT_TIMEOUT_MS, remainingMs);
    const modelStart = Date.now();

    console.log(`\n[API REVIEW] 🚀 Attempt ${attempt + 1}/${plan.length}: ${currentModel} (max ${Math.round(timeoutMs / 1000)}s)`);

    try {
      const controller = new AbortController();
      let timeoutHandle;
      const timeoutPromise = new Promise((_, reject) => {
        timeoutHandle = setTimeout(() => {
          controller.abort();
          const timeoutErr = new Error("The review took too long to complete. Try a smaller code sample.");
          timeoutErr.status = 504;
          reject(timeoutErr);
        }, timeoutMs);
      });

      const completion = await Promise.race([
        ai.models.generateContent({
          model: currentModel,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: REVIEW_SCHEMA,
            temperature: 0.1,
            maxOutputTokens: 6000,
            abortSignal: controller.signal
          }
        }),
        timeoutPromise
      ]).finally(() => {
        clearTimeout(timeoutHandle);
      });

      const geminiDuration = Date.now() - modelStart;
      const raw = completion.text ?? "";
      const parsed = extractJson(raw);
      const normalized = normalizeReviewResult(parsed, code);
      const totalDuration = Date.now() - reqStart;

      console.log(
        `[API TIMINGS] ⏱️ Model: ${currentModel} | Gemini: ${geminiDuration}ms | Total Server: ${totalDuration}ms | Payload: ${raw.length} bytes (Attempt ${attempt + 1})`
      );

      return normalized;
    } catch (err) {
      const geminiDuration = Date.now() - modelStart;
      const parsedError = parseGeminiError(err);
      lastError = parsedError;

      console.warn(
        `[API REVIEW] ⚠️ ${currentModel} failed in ${geminiDuration}ms (Status: ${parsedError.status}): ${parsedError.message}`
      );

      if (!isTransientError(parsedError)) {
        break;
      }
    }
  }

  if (!lastError) {
    lastError = new Error("The review took too long to complete. Try a smaller code sample.");
    lastError.status = 504;
  }

  const totalDuration = Date.now() - reqStart;
  console.error(`[API REVIEW] ❌ All review attempts failed after ${totalDuration}ms:`, lastError.message);
  throw lastError;
}

