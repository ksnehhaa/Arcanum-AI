// server/planner/ollamaClient.js

/*
  Calls a local Ollama model and forces JSON-only output.
  Throws on network failure or invalid JSON — caller decides
  whether to fall back to the rule-based extractor.
*/
export const callOllamaJSON = async (systemPrompt, userPrompt, { timeoutMs = 45000 } = {}) => {
  // Read env vars here, not at module load time — avoids ESM import-hoisting
  // race conditions where dotenv.config() hasn't run yet when this module loads.
  const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434/api/generate";
  const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3.1";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: `${systemPrompt}\n\nUser request:\n${userPrompt}\n\nRespond with ONLY valid JSON, no markdown, no explanation.`,
        format: "json",
        stream: false,
        options: { temperature: 0.2 },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama returned status ${response.status}`);
    }

    const data = await response.json();
    const parsed = JSON.parse(data.response);
    return parsed;
  } finally {
    clearTimeout(timeout);
  }
};