import dotenv from "dotenv";
dotenv.config();

import { generateFloorPlan, generatePlanFromRooms } from "../services/floorPlanner.js";
import { applyEdit } from "./editPlan.js";

const first = await generateFloorPlan({
  prompt: "3 bedroom house with a home office, no swimming pool",
  landSize: "2000",
  floors: "1",
  designType: "Residential",
});
console.log("V1 rooms:", first.spec.rooms.map((r) => `${r.type} ${r.width}x${r.height}`));
console.log("V1 valid:", first.meta.validation.valid);

const edit = await applyEdit(first.spec, "add a garage and make the kitchen bigger");
console.log("Method:", edit.method);
console.log("Changes:", edit.changes);

const v2 = generatePlanFromRooms(edit.spec.rooms);
console.log("V2 rooms:", edit.spec.rooms.map((r) => `${r.type} ${r.width}x${r.height}`));
console.log("V2 valid:", v2.validation.valid, "unreachable:", v2.unreachableRoomIds);