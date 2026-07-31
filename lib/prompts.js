export function getLanguageInstruction(preferredLanguage) {
  const language = String(preferredLanguage || "").trim().toLowerCase();

  if (language === "hi" || language === "hindi") {
    return "Respond in Hindi.";
  }

  if (language === "kn" || language === "kannada") {
    return "Respond in Kannada.";
  }

  return "";
}

export function withPreferredLanguage(systemPrompt, preferredLanguage) {
  const languageInstruction = getLanguageInstruction(preferredLanguage);
  return [systemPrompt, languageInstruction].filter(Boolean).join("\n\n");
}

export function extractJsonObject(text) {
  const raw = String(text || "").trim();

  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("LLM response did not contain JSON");
    }
    return JSON.parse(match[0]);
  }
}
