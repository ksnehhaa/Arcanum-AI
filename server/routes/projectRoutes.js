// server/routes/projectRoutes.js
import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

const router = express.Router();

// Every route here needs a logged-in user.
router.use(protect);

router.route("/").get(listProjects).post(createProject);
router.route("/:id").get(getProject).put(updateProject).delete(deleteProject);

export default router;