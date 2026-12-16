import { API_BASE_URL, API_TIMEOUT_MS } from "../config/api.js";
import { clearSession, getAccessToken, refreshSession } from "./auth.js";

export async function request(path, { method = "GET", body, headers = {}, ...options } = {}) {
  if (!API_BASE_URL) throw new Error("Backend is not configured. Set VITE_API_BASE_URL to enable API mode.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const send = () => fetch(`${API_BASE_URL}/${path.replace(/^\//, "")}`, {
      ...options, method, signal: controller.signal,
      headers: { ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(getAccessToken() ? { Authorization: `Bearer ${getAccessToken()}` } : {}), ...headers },
      credentials: "include",
      body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    });
    let response = await send();
    if (response.status === 401 && await refreshSession()) response = await send();
    if (response.status === 401) { clearSession(); throw new Error("Your session has expired. Please sign in again."); }
    if (!response.ok) {
      let detail = `Request failed (${response.status})`;
      try { detail = (await response.json()).message || detail; } catch { /* non-JSON error */ }
      throw new Error(detail);
    }
    if (response.status === 204) return null;
    return response.json();
  } catch (error) {
    if (error.name === "AbortError") throw new Error("The server took too long to respond. Try again.");
    if (error instanceof TypeError) throw new Error("Could not reach the backend. Check the server and CORS settings.");
    throw error;
  } finally { clearTimeout(timeout); }
}
