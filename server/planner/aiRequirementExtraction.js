// server/planner/aiRequirementExtraction.js

// server/planner/aiRequirementExtraction.js

import { callOllamaJSON } from "./ollamaClient.js";
import { extractRequirements as extractRequirementsRuleBased } from "./requirementExtraction.js";
import { FEATURE_SYNONYMS, isNegated } from "./requirementExtraction.js";

const ALLOWED_ROOM_TYPES = [
  "Living Room", "Dining Room", "Kitchen", "Master Bedroom", "Bedroom",
  "Guest Bedroom", "Bathroom", "Staircase", "Garage", "Garden",
  "Swimming Pool", "Home Office", "Gym", "Balcony", "Terrace",
  "Store Room", "Laundry", "Reception", "Waiting Area", "Office",
  "Conference Room", "Meeting Room", "Manager Cabin", "Pantry",
  "Washroom", "Server Room", "Storage", "Cafeteria", "Parking",
];

// Maps common model naming variants to our canonical room type strings.
// Small models frequently shorten/rephrase type names — normalize before validating.
const ROOM_TYPE_ALIASES = {
  "Pool": "Swimming Pool",
  "Swimming pool": "Swimming Pool",
  "Study": "Home Office",
  "Study Room": "Home Office",
  "Store": "Store Room",
  "Storeroom": "Store Room",
  "Utility Room": "Laundry",
  "Utility": "Laundry",
  "Servant Room": "Store Room",
  "Deck": "Terrace",
  "Rooftop": "Terrace",
};

const normalizeRoomType = (type) => ROOM_TYPE_ALIASES[type] || type;

const SYSTEM_PROMPT = `
You are an architectural requirement extractor. Given a free-text description
of a building a user wants, extract structured room requirements.

Allowed room types (use these exact strings only, never invent new ones):
${ALLOWED_ROOM_TYPES.join(", ")}

IMPORTANT distinctions:
- "Home Office" = a work-from-home study room in a RESIDENTIAL house.
- "Office" = a workspace room in a COMMERCIAL building (not a house).
  Only use "Office" for commercial projects, never for a home/residential request.

Return JSON in exactly this shape:
{
  "roomCounts": { "<RoomType>": <integer count> },
  "excludedRoomTypes": ["<RoomType>", ...]
}

Strict rules:
- Only include a room type in "roomCounts" if the user's request implies it should exist.
- If the user gives an explicit number ("3 bedrooms", "2 bathrooms"), use that exact number.
- If the user mentions a room without a number ("a garage"), use count 1.
- Put a room type in "excludedRoomTypes" ONLY if the user explicitly says they do NOT want it
  (e.g. "no pool", "without a garden", "skip the garage"). 
- Do NOT add a room type to "excludedRoomTypes" just because the user didn't mention it.
  Silence about a room means leave it out of BOTH lists entirely.
- excludedRoomTypes should almost always be a very short list (0-2 items), not a long list.
- Do not invent room types outside the allowed list.
`;

/*
  Cross-checks the AI's claimed exclusions against the actual prompt text.
  Small models tend to over-exclude (marking rooms as "not wanted" just
  because they weren't mentioned). We only trust an exclusion if the room's
  known synonym phrase is genuinely present AND negated in the raw prompt.
*/
const filterExclusionsAgainstPrompt = (excludedRoomTypes, rawPromptLower) => {
  return excludedRoomTypes.filter((roomType) => {
    const phrases = FEATURE_SYNONYMS[roomType];

    if (!phrases) return false;

    return phrases.some((phrase) => {
      const idx = rawPromptLower.indexOf(phrase);
      return idx !== -1 && isNegated(rawPromptLower, idx);
    });
  });
};

/*
  Mirrors filterExclusionsAgainstPrompt — small models tend to also
  over-include rooms that weren't actually requested. For optional
  features (anything with a known synonym list), only trust the AI's
  "requested" claim if the phrase genuinely appears in the prompt.
  Core structural rooms (Living Room, Kitchen, etc.) are NOT filtered
  here — those aren't in FEATURE_SYNONYMS and are handled separately.
*/
const filterInclusionsAgainstPrompt = (roomCounts, rawPromptLower) => {
  const filtered = {};

  Object.entries(roomCounts).forEach(([type, count]) => {
    const phrases = FEATURE_SYNONYMS[type];

    if (!phrases) {
      filtered[type] = count;
      return;
    }

    const mentioned = phrases.some((phrase) => rawPromptLower.includes(phrase));
    if (mentioned) {
      filtered[type] = count;
    }
  });

  return filtered;
};

const isValidAIOutput = (obj) => {
  if (!obj || typeof obj !== "object") return false;
  if (typeof obj.roomCounts !== "object") return false;
  if (!Array.isArray(obj.excludedRoomTypes)) return false;

  for (const [type, count] of Object.entries(obj.roomCounts)) {
    if (!ALLOWED_ROOM_TYPES.includes(type)) return false;
    if (!Number.isInteger(count) || count < 0 || count > 10) return false;
  }
  for (const type of obj.excludedRoomTypes) {
    if (!ALLOWED_ROOM_TYPES.includes(type)) return false;
  }

  return true;
};

export const extractRequirementsAI = async (project) => {
  const prompt = project.prompt || "";

  if (!prompt.trim()) {
    return {
      ...extractRequirementsRuleBased(project),
      extractionMethod: "rule-based-empty-prompt",
    };
  }

  try {
    const aiResult = await callOllamaJSON(SYSTEM_PROMPT, prompt);

    console.log("RAW AI OUTPUT:", JSON.stringify(aiResult, null, 2));

    // ---- Normalize naming variants before validating ----
    const normalizedRoomCounts = {};
    Object.entries(aiResult.roomCounts || {}).forEach(([type, count]) => {
      const normalizedType = normalizeRoomType(type);
      normalizedRoomCounts[normalizedType] = Math.max(
        normalizedRoomCounts[normalizedType] || 0,
        count
      );
    });

    const normalizedExclusions = (aiResult.excludedRoomTypes || []).map(normalizeRoomType);

    aiResult.roomCounts = normalizedRoomCounts;
    aiResult.excludedRoomTypes = normalizedExclusions;

    // Residential projects never use "Office" — the small model confuses it with Home Office
    if ((project.designType || "Residential") === "Residential" && aiResult.roomCounts["Office"]) {
      aiResult.roomCounts["Home Office"] = Math.max(
        aiResult.roomCounts["Home Office"] || 0,
        aiResult.roomCounts["Office"]
      );
      delete aiResult.roomCounts["Office"];
    }

    // Reject any optional feature the model included without real textual support
    aiResult.roomCounts = filterInclusionsAgainstPrompt(aiResult.roomCounts, prompt.toLowerCase());


    if (!isValidAIOutput(aiResult)) {
      throw new Error("AI output failed validation");
    }

    // ---- Build final structured result ----
    const explicitCounts = {};
    const features = {};

    ALLOWED_ROOM_TYPES.forEach((type) => {
      features[type] = { requested: false, explicitlyExcluded: false, source: "none" };
    });

    Object.entries(aiResult.roomCounts).forEach(([type, count]) => {
      if (count <= 0) return; // model said "0" meaning not wanted — skip it

      if (type === "Bedroom" || type === "Bathroom") {
        explicitCounts[type] = count;
      } else {
        features[type] = { requested: true, explicitlyExcluded: false, source: "ai" };
      }
    });

    // Regex-based count extraction is more reliable than the small AI model
    // for explicit numbers ("3 bedrooms") — prefer it when available.
    const ruleBasedCounts = extractRequirementsRuleBased(project).explicitCounts;
    if (ruleBasedCounts.Bedroom) explicitCounts.Bedroom = ruleBasedCounts.Bedroom;
    if (ruleBasedCounts.Bathroom) explicitCounts.Bathroom = ruleBasedCounts.Bathroom;

    const verifiedExclusions = filterExclusionsAgainstPrompt(
      aiResult.excludedRoomTypes,
      prompt.toLowerCase()
    );

    verifiedExclusions.forEach((type) => {
      features[type] = { requested: false, explicitlyExcluded: true, source: "ai-verified" };
    });

    return {
      designType: project.designType || "Residential",
      area: parseInt(project.landSize) || 1500,
      floors: Number(project.floors) || 1,
      explicitCounts,
      features,
      rawPrompt: prompt,
      extractionMethod: "ai",
    };
  } catch (err) {
    console.warn("Ollama extraction failed, falling back to rule-based:", err.message);
    return {
      ...extractRequirementsRuleBased(project),
      extractionMethod: "rule-based-fallback",
    };
  }
};