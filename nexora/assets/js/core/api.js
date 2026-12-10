// لایه ارتباط با بک‌اند: آدرس پایه، توکن و مدیریت خطا
export const API_BASE = "https://nexora-gp68.onrender.com/api";
const TOKEN_KEY = "nexora-token";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("ارتباط با سرور برقرار نشد. مطمئن شوید بک‌اند روشن است.", 0);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // پیام خطای FastAPI می‌تواند متن یا آرایه باشد
    const detail = data?.detail;
    const message = typeof detail === "string" ? detail : "خطایی رخ داد";
    throw new ApiError(message, response.status);
  }
  return data;
}