// server/planner/testDoors.js
import dotenv from "dotenv";
dotenv.config();

import { extractRequirementsAI } from "./aiRequirementExtraction.js";
import { selectRooms } from "./roomSelection.js";
import { buildAdjacencyGraph } from "./adjacencyModel.js";
import { placeRooms } from "./roomPlacement.js";
import { generateWalls } from "./wallGeneration.js";
import { generateDoors } from "./doorGeneration.js";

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
const result = generateDoors(placedRooms, walls, graph);

console.log("Unreachable rooms (should be empty):", result.unreachableRoomIds);
result.rooms.forEach((r) => {
  console.log(`${r.type} (id ${r.id}): ${r.doors.length} door(s)`, r.doors.map(d => `${d.side}/${d.type}`));
});
result.rooms.forEach((r) => {
  r.doors.forEach((d) => {
    console.log(`Room ${r.id} (${r.type}) door on wallId=${d.wallId}, side=${d.side}, type=${d.type}`);
  });
});