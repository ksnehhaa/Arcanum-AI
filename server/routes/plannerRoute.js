import express from "express";
import { createFloorPlan, editFloorPlan } from "../controllers/plannerController.js";

const router = express.Router();

router.post("/", createFloorPlan);
router.post("/edit", editFloorPlan);

export default router;