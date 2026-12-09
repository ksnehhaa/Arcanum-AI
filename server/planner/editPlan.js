// server/planner/editPlan.js

/*
  Turns a chat-style edit ("add a garage, make the kitchen bigger") into
  operations on the room spec. Same philosophy as Stage 1: the AI proposes,
  deterministic code verifies. Falls back to rule-based parsing if Ollama
  is unavailable or proposes nothing valid.
*/

import { callOllamaJSON } from "./ollamaClient.js";
import { FEATURE_SYNONYMS } from "./requirementExtraction.js";
import { BASE_DIMENSIONS, getDimensions } from "./roomSelection.js";

const MAX_ROOMS = 30;
const MIN_SCALE = 0.6;
const MAX_SCALE = 1.8;

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// =====================================================
// ROOM TYPE MATCHING
// =====================================================

const CORE_PHRASES = {
  "Living Room": ["living room", "living", "lounge", "hall"],
  "Dining Room": ["dining room", "dining"],
  Kitchen: ["kitchen"],
  "Master Bedroom": ["master bedroom", "master suite", "master"],
  Bedroom: ["bedroom", "bed room"],
  "Guest Bedroom": ["guest bedroom", "guest room"],
  Bathroom: ["bathroom", "bath", "toilet", "restroom"],
  Reception: ["reception"],
  "Waiting Area": ["waiting area", "waiting room"],
  Office: ["office"],
  "Conference Room": ["conference room", "conference"],
  "Manager Cabin": ["manager cabin", "manager"],
  Pantry: ["pantry"],
  Washroom: ["washroom"],
};

const PHRASES_BY_TYPE = {};
[CORE_PHRASES, FEATURE_SYNONYMS].forEach((map) => {
  Object.entries(map).forEach(([type, phrases]) => {
    PHRASES_BY_TYPE[type] = [...(PHRASES_BY_TYPE[type] || []), ...phrases];
  });
});

// Longest phrase first so "master bedroom" wins over "bedroom"
const PHRASE_LIST = Object.entries(PHRASES_BY_TYPE)
  .flatMap(([type, phrases]) => phrases.map((phrase) => ({ phrase, type })))
  .sort((a, b) => b.phrase.length - a.phrase.length);

const RESIDENTIAL_REMAP = {
  Office: "Home Office",
  Washroom: "Bathroom",
  Storage: "Store Room",
};

const phraseRegex = (phrase) => new RegExp(`\\b${phrase}s?\\b`, "i");

const resolveType = (text, designType) => {
  const lower = text.toLowerCase();
  for (const { phrase, type } of PHRASE_LIST) {
    if (phraseRegex(phrase).test(lower)) {
      const finalType =
        designType === "Residential" && RESIDENTIAL_REMAP[type]
          ? RESIDENTIAL_REMAP[type]
          : type;
      return { type: finalType, phrase };
    }
  }
  return null;
};

// Does the instruction genuinely mention this room type? (verifies the AI)
const instructionMentions = (instruction, type, designType) => {
  const lower = instruction.toLowerCase();
  const candidates = Object.entries(RESIDENTIAL_REMAP)
    .filter(([, mapped]) => mapped === type && designType === "Residential")
    .map(([original]) => original);
  const types = [type, ...candidates];

  return types.some((t) =>
    (PHRASES_BY_TYPE[t] || []).some((p) => phraseRegex(p).test(lower))
  );
};

const DIRECTION_WORDS = {
  bigger: ["bigger", "larger", "increase", "expand", "enlarge", "wider", "grow"],
  smaller: ["smaller", "reduce", "shrink", "decrease", "compact", "narrower"],
};

// Looks at the text immediately around the room's phrase for a direction word,
// so we can catch the AI reporting the wrong scale sign.
const directionNear = (text, type) => {
  const lower = text.toLowerCase();
  for (const phrase of PHRASES_BY_TYPE[type] || []) {
    const match = lower.match(phraseRegex(phrase));
    if (!match) continue;
    const idx = match.index;
    const window = lower.slice(Math.max(0, idx - 40), idx + phrase.length + 40);
    if (DIRECTION_WORDS.bigger.some((w) => window.includes(w))) return "bigger";
    if (DIRECTION_WORDS.smaller.some((w) => window.includes(w))) return "smaller";
  }
  return null;
};

// =====================================================
// SPEC SANITIZING (spec comes from the client — never trust it)
// =====================================================

export const sanitizeSpec = (spec) => {
  if (!spec || !Array.isArray(spec.rooms) || spec.rooms.length === 0) {
    throw new Error("Invalid plan spec");
  }

  let rooms = spec.rooms.slice(0, MAX_ROOMS).map((r, i) => {
    if (!BASE_DIMENSIONS[r.type]) {
      throw new Error(`Unknown room type in spec: ${r.type}`);
    }
    return {
      id: Number.isInteger(r.id) ? r.id : i + 1,
      type: r.type,
      width: clamp(Number(r.width) || 150, 40, 600),
      height: clamp(Number(r.height) || 130, 40, 600),
    };
  });

  const ids = new Set(rooms.map((r) => r.id));
  if (ids.size !== rooms.length) {
    rooms = rooms.map((r, i) => ({ ...r, id: i + 1 }));
  }

  return {
    designType: spec.designType === "Commercial" ? "Commercial" : "Residential",
    area: clamp(parseInt(spec.area) || 1500, 300, 20000),
    floors: clamp(Number(spec.floors) || 1, 1, 4),
    rooms,
  };
};

// =====================================================
// RULE-BASED PARSING (fallback)
// =====================================================

const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
const numToken = "(\\d+|one|two|three|four|five|six)";

const parseNumber = (token) => {
  const n = parseInt(token, 10);
  return Number.isNaN(n) ? NUMBER_WORDS[token.toLowerCase()] || null : n;
};

const parseRuleBased = (instruction, designType) => {
  const operations = [];
  const clauses = instruction
    .toLowerCase()
    .split(/,|;|\band\b|\bthen\b|\balso\b/)
    .map((c) => c.trim())
    .filter(Boolean);

  clauses.forEach((clause) => {
    const found = resolveType(clause, designType);
    if (!found) return;

    const { type, phrase } = found;

    const countMatch = clause.match(
      new RegExp(`${numToken}\\s+(?:more\\s+|extra\\s+|additional\\s+|new\\s+)?${phrase}`)
    );
    const explicitCount = countMatch ? parseNumber(countMatch[1]) : null;

    if (/\b(bigger|larger|expand|increase|enlarge|wider)\b/.test(clause)) {
      operations.push({ action: "resize", roomType: type, scale: 1.25 });
    } else if (/\b(smaller|reduce|shrink|decrease|compact)\b/.test(clause)) {
      operations.push({ action: "resize", roomType: type, scale: 0.8 });
    } else if (/\b(make it|change to|set to|have)\b/.test(clause) && explicitCount) {
      operations.push({ action: "set_count", roomType: type, count: explicitCount });
    } else if (/\b(remove|delete|drop|without|get rid of|no)\b/.test(clause)) {
      operations.push({ action: "remove", roomType: type, count: explicitCount || 1 });
    } else if (/\b(add|include|insert|put|need|want|another|extra|more|with)\b/.test(clause)) {
      operations.push({ action: "add", roomType: type, count: explicitCount || 1 });
    }
  });

  return operations;
};

// =====================================================
// AI PARSING + VERIFICATION
// =====================================================

const buildSystemPrompt = () => `
You convert a user's edit request for an existing floor plan into JSON operations.

Allowed room types (use these exact strings only):
${Object.keys(BASE_DIMENSIONS).join(", ")}

Return JSON in exactly this shape:
{ "operations": [ { "action": "add" | "remove" | "resize" | "set_count", "roomType": "<RoomType>", "count": <integer>, "scale": <number> } ] }

Rules:
- add: "count" = how many rooms to add.
- remove: "count" = how many rooms to remove.
- resize: "scale" above 1 makes the room bigger, below 1 smaller (1.25 = bigger, 0.8 = smaller). No count.
- set_count: "count" = the final total number of that room type.
- Only include operations the user explicitly asked for. Never add anything extra.
- If the request asks for no change, return { "operations": [] }.
`;

const summarizeRooms = (rooms) => {
  const counts = {};
  rooms.forEach((r) => { counts[r.type] = (counts[r.type] || 0) + 1; });
  return Object.entries(counts).map(([t, n]) => `${t} x${n}`).join(", ");
};

const validateAIOperations = (ops, instruction, designType) => {
  if (!Array.isArray(ops)) return [];

  return ops
    .map((op) => {
      if (!op || typeof op !== "object") return null;

      const resolved = BASE_DIMENSIONS[op.roomType]
        ? { type: op.roomType }
        : resolveType(String(op.roomType || ""), designType);
      if (!resolved) return null;

      const type = resolved.type;
      if (!BASE_DIMENSIONS[type]) return null;
      if (!instructionMentions(instruction, type, designType)) return null; // AI invented it

      if (op.action === "add" || op.action === "remove" || op.action === "set_count") {
        const count = Number(op.count);
        if (!Number.isInteger(count) || count < 1 || count > 10) return null;
        return { action: op.action, roomType: type, count };
      }

            if (op.action === "resize") {
        const scale = Number(op.scale);
        if (!Number.isFinite(scale) || scale < 0.5 || scale > 2 || scale === 1) return null;

        const direction = directionNear(instruction, type);
        if (direction === "bigger" && scale < 1) return null;
        if (direction === "smaller" && scale > 1) return null;

        return { action: "resize", roomType: type, scale };
      } 

      return null;
    })
    .filter(Boolean);
};

// =====================================================
// APPLY OPERATIONS
// =====================================================

const applyOperations = (spec, operations) => {
  let rooms = spec.rooms.map((r) => ({ ...r }));
  const changes = [];

  const nextId = () => Math.max(0, ...rooms.map((r) => r.id)) + 1;

  const addRooms = (type, count) => {
    let added = 0;
    for (let i = 0; i < count && rooms.length < MAX_ROOMS; i++) {
      const { width, height } = getDimensions(type, spec.area);
      rooms.push({ id: nextId(), type, width, height });
      added++;
    }
    return added;
  };

  const removeRooms = (type, count) => {
    let removed = 0;
    for (let i = rooms.length - 1; i >= 0 && removed < count; i--) {
      if (rooms[i].type === type && rooms.length > 1) {
        rooms.splice(i, 1);
        removed++;
      }
    }
    return removed;
  };

  operations.forEach((op) => {
    const { roomType: type } = op;
    const existing = rooms.filter((r) => r.type === type).length;

    if (op.action === "add") {
      const added = addRooms(type, op.count);
      if (added > 0) changes.push(`added ${added} ${type}${added > 1 ? "s" : ""}`);
    }

    if (op.action === "remove") {
      const removed = removeRooms(type, op.count);
      if (removed > 0) changes.push(`removed ${removed} ${type}${removed > 1 ? "s" : ""}`);
      else if (existing === 0) changes.push(`there was no ${type} to remove`);
    }

    if (op.action === "set_count") {
      if (op.count > existing) {
        const added = addRooms(type, op.count - existing);
        if (added > 0) changes.push(`now ${existing + added} ${type}s`);
      } else if (op.count < existing) {
        const removed = removeRooms(type, existing - op.count);
        if (removed > 0) changes.push(`now ${existing - removed} ${type}${existing - removed === 1 ? "" : "s"}`);
      }
    }

    if (op.action === "resize") {
      if (existing === 0) {
        changes.push(`there is no ${type} to resize`);
        return;
      }
      const base = getDimensions(type, spec.area);
      rooms = rooms.map((r) => {
        if (r.type !== type) return r;
        const ratioW = clamp((r.width / base.width) * op.scale, MIN_SCALE, MAX_SCALE);
        const ratioH = clamp((r.height / base.height) * op.scale, MIN_SCALE, MAX_SCALE);
        return { ...r, width: Math.round(base.width * ratioW), height: Math.round(base.height * ratioH) };
      });
      changes.push(`made the ${type} ${op.scale > 1 ? "larger" : "smaller"}`);
    }
  });

  return { spec: { ...spec, rooms }, changes };
};

// =====================================================
// PUBLIC ENTRY POINT
// =====================================================

export const applyEdit = async (rawSpec, instruction) => {
  const spec = sanitizeSpec(rawSpec);
  const text = String(instruction || "").slice(0, 500);

  let operations = [];
  let method = "rule-based";

    try {
    const aiResult = await callOllamaJSON(
      buildSystemPrompt(),
      `Current plan: ${summarizeRooms(spec.rooms)}\nEdit request: ${text}`
    );
    const rawCount = Array.isArray(aiResult.operations) ? aiResult.operations.length : 0;
    const validated = validateAIOperations(aiResult.operations, text, spec.designType);

    // Only trust the AI's batch if every proposed op survived verification.
    // A partial pass means something was wrong (type or direction) — safer
    // to let the rule-based parser handle the whole instruction instead.
    if (rawCount > 0 && validated.length === rawCount) {
      operations = validated;
      method = "ai";
    }
  } catch (err) {
    console.warn("Ollama edit parsing failed, using rules:", err.message);
  }
  if (operations.length === 0) {
    operations = parseRuleBased(text, spec.designType);
  }

  const result = applyOperations(spec, operations);
  return { ...result, method };
};