// src/api/accountApi.js
const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const getToken = () => {
  const direct = localStorage.getItem("token");
  if (direct) return direct;
  try {
    return JSON.parse(localStorage.getItem("user") || "null")?.token || null;
  } catch {
    return null;
  }
};

const request = async (url, options = {}) => {
  const token = getToken();

  const response = await fetch(url, {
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

const ACCOUNT = `${BASE_URL}/api/account`;

export const getAccountSummary = () => request(ACCOUNT);
export const updateProfile = (username) => request(`${ACCOUNT}/profile`, { method: "PUT", body: JSON.stringify({ username }) });
export const exportAccountData = () => request(`${ACCOUNT}/export`);
export const deleteAccount = () => request(ACCOUNT, { method: "DELETE", body: JSON.stringify({ confirm: "DELETE" }) });
export const getSystemStatus = () => request(`${BASE_URL}/api/system/health`);