// server/routes/systemRoutes.js
import express from "express";
import mongoose from "mongoose";
import { checkAI } from "../utils/aiStatus.js";

const router = express.Router();

// Public: only reports whether things are up, nothing about any user.
router.get("/health", async (req, res) => {
  res.json({
    success: true,
    server: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    ai: await checkAI(),
  });
});

export default router;