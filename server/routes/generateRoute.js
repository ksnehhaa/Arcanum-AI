import express from "express";
import { generateArchitecture, editArchitecture } from "../controllers/generateController.js";

const router = express.Router();

router.post("/", generateArchitecture);
router.post("/edit", editArchitecture);

export default router;