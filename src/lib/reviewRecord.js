const LANGUAGE_INFO = {
  javascript: { label: "JavaScript", ext: "js" },
  python: { label: "Python", ext: "py" },
  cpp: { label: "C++", ext: "cpp" },
  c: { label: "C", ext: "c" },
  java: { label: "Java", ext: "java" }
};

export function guessLanguageId(code) {
  const snippet = String(code || "");
  if (snippet.includes("#include <stdio.h>") || (snippet.includes("#include") && snippet.includes("char*") && !snippet.includes("std::"))) {
    return "c";
  }
  if (snippet.includes("#include") || snippet.includes("std::")) {
    return "cpp";
  }
  if (snippet.includes("public class ") || snippet.includes("System.out.")) {
    return "java";
  }
  if (snippet.includes("def ") || (snippet.includes("import ") && snippet.includes(":"))) {
    return "python";
  }
  return "javascript";
}

export function getRecordDetails(record) {
  const result = record.result || {};
  const findingsCount = Array.isArray(result.issues) ? result.issues.length : (result.findings?.length || 0);
  const score = Number.isFinite(Number(result.score)) ? Number(result.score) : 0;

  const languageId = LANGUAGE_INFO[record.language] ? record.language : guessLanguageId(record.code);
  const { label, ext } = LANGUAGE_INFO[languageId];
  const fileName = record.file_name || `code_review.${ext}`;

  const dateStr = new Date(record.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return { findingsCount, score, lang: label, languageId, fileName, dateStr };
}
