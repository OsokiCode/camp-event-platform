const API_URL = "http://localhost:8080/api";
const CAMP_URL = `${API_URL}/camps`;
const AUTH_URL = `${API_URL}/auth`;

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(data?.error || `API Error ${res.status}`);
  }

  return data;
}
