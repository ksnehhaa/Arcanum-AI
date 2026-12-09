// server/planner/testValidation.js
import dotenv from "dotenv";
dotenv.config();

import { extractRequirementsAI } from "./aiRequirementExtraction.js";
import { selectRooms } from "./roomSelection.js";
import { buildAdjacencyGraph } from "./adjacencyModel.js";
import { placeRooms } from "./roomPlacement.js";
import { validateLayout } from "./geometryValidation.js";

const requirements = await extractRequirementsAI({
  prompt: "I want a cozy home with 3 bedrooms, a home office, and definitely no swimming pool",
  landSize: "2000",
  floors: "1",
  designType: "Residential",
});

const rooms = selectRooms(requirements);
const graph = buildAdjacencyGraph(rooms);
const placedRooms = placeRooms(rooms, graph);
const validation = validateLayout(placedRooms);

console.log("VALID:", validation.valid);
console.log("ISSUES:", JSON.stringify(validation.issues, null, 2));