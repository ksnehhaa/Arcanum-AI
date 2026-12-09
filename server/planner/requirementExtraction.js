// server/planner/requirementExtraction.js

/*
  Turns the raw prompt + form fields into a structured requirement list.
  This does NOT decide layout or dimensions — only "what rooms/features
  does the user want, and how confident are we."
*/

// =====================================================
// SYNONYM MAP
// room type -> array of phrases that should match it
// =====================================================

export const FEATURE_SYNONYMS = {
  Garage: ["garage", "car parking", "parking space", "carport"],
  Garden: ["garden", "lawn", "backyard"],
  "Swimming Pool": ["pool", "swimming pool"],
  "Home Office": ["home office", "study room", "study", "workspace"],
  Gym: ["gym", "workout room", "fitness room"],
  Balcony: ["balcony"],
  Terrace: ["terrace", "rooftop"],
  "Store Room": ["store room", "storeroom", "storage room"],
  Laundry: ["laundry", "utility room", "washing area"],
  "Server Room": ["server room", "server rack", "data room"],
  Cafeteria: ["cafeteria", "canteen"],
  "Meeting Room": ["meeting room"],
  Storage: ["storage"],
  Parking: ["parking lot", "parking area"],
  Staircase: ["staircase", "stairs", "stairway", "multi-storey", "multi-story", "duplex"],
  "Guest Bedroom": ["guest bedroom", "guest room"],
};
// Words that flip a match from "wants it" to "explicitly excludes it"
export const NEGATION_WORDS = [
  "no ", "not ", "without ", "don't want ", "do not want ",
  "exclude ", "skip ", "remove ",
];

// =====================================================
// EXPLICIT COUNT EXTRACTION
// e.g. "3 bedrooms", "two bathrooms", "4 bhk"
// =====================================================

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

const parseCount = (token) => {
  const n = parseInt(token, 10);
  if (!Number.isNaN(n)) return n;
  return NUMBER_WORDS[token.toLowerCase()] || null;
};

// Matches "<number> bedroom(s)" / "<number> bathroom(s)" / "<number>bhk"
const extractExplicitCounts = (prompt) => {
  const counts = {};

  const bhkMatch = prompt.match(/(\d+|\bone\b|\btwo\b|\bthree\b|\bfour\b|\bfive\b)\s*-?\s*bhk/i);
  if (bhkMatch) {
    const n = parseCount(bhkMatch[1]);
    if (n) counts.Bedroom = n; // BHK convention: N bedrooms
  }

  const bedroomMatch = prompt.match(/(\d+|\bone\b|\btwo\b|\bthree\b|\bfour\b|\bfive\b)\s+bedrooms?/i);
  if (bedroomMatch) {
    const n = parseCount(bedroomMatch[1]);
    if (n) counts.Bedroom = n;
  }

  const bathroomMatch = prompt.match(/(\d+|\bone\b|\btwo\b|\bthree\b|\bfour\b|\bfive\b)\s+bathrooms?/i);
  if (bathroomMatch) {
    const n = parseCount(bathroomMatch[1]);
    if (n) counts.Bathroom = n;
  }

  return counts;
};

// =====================================================
// NEGATION-AWARE PHRASE MATCH
// =====================================================

export const isNegated = (prompt, phraseIndex) => {
  // Look at up to 15 characters before the matched phrase
  const windowStart = Math.max(0, phraseIndex - 15);
  const before = prompt.slice(windowStart, phraseIndex);

  return NEGATION_WORDS.some((neg) => before.includes(neg));
};

const matchFeature = (prompt, roomType) => {
  const phrases = FEATURE_SYNONYMS[roomType] || [];

  for (const phrase of phrases) {
    const idx = prompt.indexOf(phrase);
    if (idx !== -1) {
      return {
        matched: true,
        excluded: isNegated(prompt, idx),
        matchedPhrase: phrase,
      };
    }
  }

  return { matched: false, excluded: false, matchedPhrase: null };
};

// =====================================================
// MAIN EXTRACTION
// =====================================================

export const extractRequirements = (project) => {
  const prompt = (project.prompt || "").toLowerCase();
  const area = parseInt(project.landSize) || 1500;
  const floors = Number(project.floors) || 1;
  const designType = project.designType || "Residential";

  const explicitCounts = extractExplicitCounts(prompt);

  const optionalFeatures = Object.keys(FEATURE_SYNONYMS);
  const features = {};

  optionalFeatures.forEach((roomType) => {
    const result = matchFeature(prompt, roomType);

    features[roomType] = {
      requested: result.matched && !result.excluded,
      explicitlyExcluded: result.matched && result.excluded,
      source: result.matched ? "prompt" : "none",
    };
  });

  return {
    designType,
    area,
    floors,
    explicitCounts,   // e.g. { Bedroom: 3, Bathroom: 2 }
    features,         // e.g. { Garage: { requested: true, ... }, ... }
    rawPrompt: project.prompt || "",
  };
};