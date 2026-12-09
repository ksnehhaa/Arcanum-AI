// server/routes/accountRoutes.js
import express from "express";
import protect from "../middleware/authMiddleware.js";
import { getAccountSummary, updateProfile, exportData, deleteAccount } from "../controllers/accountController.js";

const router = express.Router();

router.use(protect);

router.get("/", getAccountSummary);
router.put("/profile", updateProfile);
router.get("/export", exportData);
router.delete("/", deleteAccount);

export default router;