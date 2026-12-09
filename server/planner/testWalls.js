// server/planner/testWalls.js
import dotenv from "dotenv";
dotenv.config();

import { extractRequirementsAI } from "./aiRequirementExtraction.js";
import { selectRooms } from "./roomSelection.js";
import { buildAdjacencyGraph } from "./adjacencyModel.js";
import { placeRooms } from "./roomPlacement.js";
import { generateWalls } from "./wallGeneration.js";

const requirements = await extractRequirementsAI({
  prompt: "I want a cozy home with 3 bedrooms, a home office, and definitely no swimming pool",
  landSize: "2000",
  floors: "1",
  designType: "Residential",
});

const rooms = selectRooms(requirements);
const graph = buildAdjacencyGraph(rooms);
const placedRooms = placeRooms(rooms, graph);
const walls = generateWalls(placedRooms);

const interiorCount = walls.filter(w => !w.isExterior).length;
const exteriorCount = walls.filter(w => w.isExterior).length;

console.log(`Total walls: ${walls.length} (interior: ${interiorCount}, exterior: ${exteriorCount})`);
console.log(JSON.stringify(walls, null, 2));