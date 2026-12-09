// src/api/projectApi.js
// Same backend as your other api files. (Not VITE_API_URL: that one already holds the login address.)
const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const API_URL = `${BASE_URL}/api/projects`;

// The login token: stored on its own, or inside the saved user object.
const getToken = () => {
  const direct = localStorage.getItem("token");
  if (direct) return direct;
  try {
    return JSON.parse(localStorage.getItem("user") || "null")?.token || null;
  } catch {
    return null;
  }
};

const request = async (path, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success !== true) {
    throw new Error(data.message || "The server sent an unexpected reply");
  }

  return data;
};

export const listProjects = () => request("");
export const getProject = (id) => request(`/${id}`);
export const createProject = (payload) => request("", { method: "POST", body: JSON.stringify(payload) });
export const updateProject = (id, payload) => request(`/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const deleteProject = (id) => request(`/${id}`, { method: "DELETE" });