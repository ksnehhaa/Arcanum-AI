const API_URL = "http://localhost:5000/api/planner";

export const generateFloorPlan = async (projectData) => {

  const response = await fetch(API_URL, {

    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(projectData),

  });

  if (!response.ok) {
    throw new Error("Failed to generate floor plan");
  }

  return await response.json();

};