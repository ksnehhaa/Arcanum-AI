const API_URL = "http://localhost:5000/api/generate";

export const generateArchitecture = async (projectData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(projectData),
  });

  if (!response.ok) {
    throw new Error("Failed to generate architecture");
  }

  return await response.json();
};

export const editArchitecture = async (spec, instruction, version) => {
  const response = await fetch(`${API_URL}/edit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ spec, instruction, version }),
  });

  if (!response.ok) {
    throw new Error("Failed to edit architecture");
  }

  return await response.json();
};