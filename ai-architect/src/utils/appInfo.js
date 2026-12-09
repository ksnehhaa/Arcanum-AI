export const APP_VERSION = "0.1.0";
export const LAST_UPDATED = "October 2026";

// Put your GitHub repository address here once it exists, e.g.
// "https://github.com/your-name/Arcanum-AI". The "Report a bug" link uses it.
export const REPO_URL = "";

export const CHANGELOG = [
  {
    version: "0.1.0",
    date: "October 2026",
    items: [
      "Describe a building and get a 2D floor plan with walls, doors, windows and dimensions",
      "Refine the plan by chatting: add, remove or resize rooms",
      "3D view with furniture, a roof and doors that open",
      "Save projects and find them on your dashboard",
    ],
  },
];

export const CREDITS = [
  ["React", "Interface"],
  ["three.js", "3D view"],
  ["Ollama", "Runs the language model on your own computer"],
  ["Meta Llama 3.2", "Reads your description (run through Ollama)"],
  ["Express and MongoDB", "Server and saved projects"],
];