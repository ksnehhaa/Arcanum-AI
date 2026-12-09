import dotenv from "dotenv";
dotenv.config();

import { extractRequirementsAI } from "./aiRequirementExtraction.js";
import { buildAdjacencyGraph } from "./adjacencyModel.js";

// --- Minimal throwaway room builder, just for this test ---
// (The real version of this logic belongs in Stage 3, not here.)
const buildRoomsFromRequirements = (requirements) => {
  const rooms = [];
  let nextId = 1;
  const CORE_TYPES = ["Living Room", "Dining Room", "Kitchen"];

  CORE_TYPES.forEach((type) => {
    rooms.push({ id: nextId++, type });
  });

  const bedroomCount = requirements.explicitCounts.Bedroom || 2;
  rooms.push({ id: nextId++, type: "Master Bedroom" });
  for (let i = 1; i < bedroomCount; i++) {
    rooms.push({ id: nextId++, type: "Bedroom" });
  }

  const bathroomCount = requirements.explicitCounts.Bathroom || 1;
  for (let i = 0; i < bathroomCount; i++) {
    rooms.push({ id: nextId++, type: "Bathroom" });
  }

  Object.entries(requirements.features).forEach(([type, info]) => {
    if (CORE_TYPES.includes(type)) return;
    if (info.requested) {
      rooms.push({ id: nextId++, type });
    }
  });

  return rooms;
};

const requirements = await extractRequirementsAI({
  prompt: "I want a cozy home with 3 bedrooms, a home office, and definitely no swimming pool",
  landSize: "2000",
  floors: "1",
  designType: "Residential",
});

console.log("--- ROOMS ---");
const rooms = buildRoomsFromRequirements(requirements);
console.log(JSON.stringify(rooms, null, 2));

console.log("--- ADJACENCY GRAPH ---");
const graph = buildAdjacencyGraph(rooms);
console.log(JSON.stringify(graph, null, 2));