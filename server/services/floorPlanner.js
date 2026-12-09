// server/services/floorPlanner.js

import { extractRequirementsAI } from "../planner/aiRequirementExtraction.js";
import { selectRooms } from "../planner/roomSelection.js";
import { buildAdjacencyGraph } from "../planner/adjacencyModel.js";
import { placeRooms } from "../planner/roomPlacement.js";
import { validateLayout } from "../planner/geometryValidation.js";
import { generateWalls } from "../planner/wallGeneration.js";
import { generateDoors } from "../planner/doorGeneration.js";
import { generateWindows } from "../planner/windowGeneration.js";

const toSpecRooms = (rooms) =>
  rooms.map(({ id, type, width, height }) => ({ id, type, width, height }));

/*
  Everything after room selection. Used by both the first generation
  and every edit, so they can never drift apart.
*/
export const generatePlanFromRooms = (specRooms) => {
  const rooms = specRooms.map((r) => ({
    ...r,
    floor: 1,
    doors: [],
    windows: [],
    connectedTo: [],
  }));

  const adjacencyGraph = buildAdjacencyGraph(rooms);
  const placedRooms = placeRooms(rooms, adjacencyGraph);

  const validation = validateLayout(placedRooms);
  if (!validation.valid) {
    console.warn("Floor plan validation issues:", validation.issues);
  }

  const walls = generateWalls(placedRooms);
  const doorResult = generateDoors(placedRooms, walls, adjacencyGraph);

  if (doorResult.unreachableRoomIds.length > 0) {
    console.warn("Rooms still unreachable:", doorResult.unreachableRoomIds);
  }

  const finalRooms = generateWindows(doorResult.rooms, walls);

  return {
    rooms: finalRooms,
    walls,
    validation,
    unreachableRoomIds: doorResult.unreachableRoomIds,
  };
};

export const generateFloorPlan = async (project) => {
  const requirements = await extractRequirementsAI(project);
  const selected = selectRooms(requirements);

  const spec = {
    designType: requirements.designType,
    area: requirements.area,
    floors: requirements.floors,
    rooms: toSpecRooms(selected),
  };

  const plan = generatePlanFromRooms(spec.rooms);

  return {
    rooms: plan.rooms,
    walls: plan.walls,
    spec,
    version: 1,
    meta: {
      extractionMethod: requirements.extractionMethod,
      validation: plan.validation,
      unreachableRoomIds: plan.unreachableRoomIds,
    },
  };
};