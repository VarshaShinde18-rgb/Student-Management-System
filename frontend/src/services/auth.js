import { API_BASE_URL } from "../config/api.js";

let accessToken = null;
const SESSION_KEY = "sms_authenticated";
export const getAccessToken = () => accessToken;
export const hasSession = () => sessionStorage.getItem(SESSION_KEY) === "true";
export function setAccessToken(token) { accessToken = token; sessionStorage.setItem(SESSION_KEY, "true"); }
export function clearSession() { accessToken = null; sessionStorage.removeItem(SESSION_KEY); }

async function authRequest(path, body, headers = {}) {
  if (!API_BASE_URL) throw new Error("Authentication server is not configured. Set VITE_API_BASE_URL.");
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    method: "POST", credentials: "include", headers: {
      "Content-Type": "application/json",
      ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}),
      ...headers,
    }, body: JSON.stringify(body),
  });
  const result = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.detail || result.message || `Authentication failed (${response.status}).`);
  return result;
}

export async function googleLogin(credential) {
  const result = await authRequest("auth/google/", { credential });
  setAccessToken(result.access);
  return result.user;
}

export async function refreshSession() {
  if (!hasSession()) return false;
  try {
    const csrfResponse = await fetch(`${API_BASE_URL}/auth/csrf/`, { credentials: "include" });
    if (!csrfResponse.ok) throw new Error("Could not prepare secure token refresh.");
    const { csrfToken } = await csrfResponse.json();
    const result = await authRequest("auth/token/refresh/", {}, { "X-CSRFToken": csrfToken });
    setAccessToken(result.access);
    return true;
  } catch { clearSession(); return false; }
}

export async function logout() {
  try {
    if (await refreshSession()) await authRequest("auth/logout/", {});
  } finally { clearSession(); }
}
