// server/planner/testAIExtraction.js
import dotenv from "dotenv";
dotenv.config();

console.log("OLLAMA_URL:", process.env.OLLAMA_URL);
console.log("OLLAMA_MODEL:", process.env.OLLAMA_MODEL);

import { extractRequirementsAI } from "./aiRequirementExtraction.js";

const result = await extractRequirementsAI({
  prompt: "I want a cozy home with 3 bedrooms, a home office, and definitely no swimming pool",
  landSize: "2000",
  floors: "1",
  designType: "Residential",
});

console.log(JSON.stringify(result, null, 2));