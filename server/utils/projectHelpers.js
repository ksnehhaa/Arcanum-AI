// server/utils/projectHelpers.js
// Small pure helpers for the projects feature.

// Only these form fields are stored, each capped in length (the body comes from the client).
const FORM_FIELDS = {
  designType: 60,
  purpose: 60,
  location: 120,
  landSize: 40,
  floors: 10,
  budget: 40,
  style: 60,
  prompt: 2000,
};

export const cleanFormData = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const out = {};
  Object.entries(FORM_FIELDS).forEach(([key, max]) => {
    if (source[key] !== undefined && source[key] !== null) out[key] = String(source[key]).slice(0, max);
  });
  return out;
};

export const cleanTitle = (title) => String(title ?? "").replace(/\s+/g, " ").trim().slice(0, 120);

// Default project name: the start of the prompt.
export const deriveTitle = (formData, spec) => {
  const prompt = cleanTitle(formData?.prompt);
  if (prompt) return prompt.length > 60 ? `${prompt.slice(0, 57)}...` : prompt;
  return `${spec.designType} plan`;
};

// What the dashboard card needs, without loading the whole plan.
export const summarize = (spec) => ({
  designType: spec.designType,
  floors: spec.floors,
  roomCount: spec.rooms.length,
});