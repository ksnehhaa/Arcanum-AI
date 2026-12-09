// server/utils/aiStatus.js
// Is the local AI reader (Ollama) reachable, and is the model installed?

export const checkAI = async () => {
  const model = process.env.OLLAMA_MODEL || "llama3.1";
  const generateUrl = process.env.OLLAMA_URL || "http://localhost:11434/api/generate";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);

  try {
    const response = await fetch(`${new URL(generateUrl).origin}/api/tags`, { signal: controller.signal });
    if (!response.ok) return { status: "offline", model, modelInstalled: false };

    const data = await response.json();
    const modelInstalled = (data.models || []).some(
      (m) => m.name === model || m.name.startsWith(`${model}:`)
    );
    return { status: "online", model, modelInstalled };
  } catch {
    return { status: "offline", model, modelInstalled: false };
  } finally {
    clearTimeout(timer);
  }
};