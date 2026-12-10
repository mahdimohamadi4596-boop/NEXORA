// وضعیت کاربر، پروفایل، آدرس‌ها، علاقه‌مندی‌ها و دسترس‌پذیری: همه از بک‌اند
import { request, getToken, setToken, clearToken } from "./api.js";

// ---------- ورود و ثبت‌نام ----------
export function isLoggedIn() {
  return Boolean(getToken());
}

export async function register(payload) {
  const data = await request("/auth/register", { method: "POST", body: payload });
  setToken(data.token);
  window.dispatchEvent(new Event("session-change"));
  return data.user;
}

export async function login(contact, password) {
  const data = await request("/auth/login", {
    method: "POST",
    body: { contact, password },
  });
  setToken(data.token);
  window.dispatchEvent(new Event("session-change"));
  return data.user;
}

export async function logout() {
  try {
    await request("/auth/logout", { method: "POST" });
  } finally {
    clearToken();
    window.dispatchEvent(new Event("session-change"));
  }
}

// ---------- پروفایل ----------
let profileCache = null;

export async function getProfile() {
  if (!profileCache) {
    profileCache = await request("/account/profile");
  }
  return profileCache;
}

export async function saveProfile(payload) {
  profileCache = await request("/account/profile", { method: "PUT", body: payload });
  return profileCache;
}

// ---------- آدرس‌ها ----------
export async function getAddresses() {
  return request("/account/addresses");
}

export async function addAddress(address) {
  return request("/account/addresses", { method: "POST", body: address });
}

export async function removeAddress(id) {
  return request(`/account/addresses/${id}`, { method: "DELETE" });
}

// ---------- دسترس‌پذیری ----------
export const ACCESSIBILITY_OPTIONS = [
  { key: "hearing", label: "کم‌شنوا یا ناشنوا" },
  { key: "vision", label: "کم‌بینا یا نابینا" },
  { key: "mobility", label: "محدودیت حرکتی" },
  { key: "speech", label: "اختلال گفتاری" },
];

export async function getAccessibility() {
  return request("/account/accessibility");
}

export async function saveAccessibility(value) {
  return request("/account/accessibility", { method: "PUT", body: value });
}

// ---------- علاقه‌مندی‌ها ----------
// لیست علاقه‌مندی‌ها یک‌بار از سرور خوانده می‌شود و در حافظه نگه داشته می‌شود
let favoritesCache = null;

export async function getFavorites() {
  if (!favoritesCache) {
    const items = await request("/account/favorites");
    favoritesCache = new Set(items.map((item) => item.product_id));
  }
  return [...favoritesCache];
}

export async function loadFavoriteItems() {
  return request("/account/favorites");
}

export function isFavorite(id) {
  return favoritesCache ? favoritesCache.has(Number(id)) : false;
}

export async function toggleFavorite(id) {
  const numId = Number(id);
  if (!favoritesCache) await getFavorites();

  if (favoritesCache.has(numId)) {
    await request(`/account/favorites/${numId}`, { method: "DELETE" });
    favoritesCache.delete(numId);
  } else {
    await request(`/account/favorites/${numId}`, { method: "PUT" });
    favoritesCache.add(numId);
  }

  window.dispatchEvent(new Event("favorites-change"));
  return favoritesCache.has(numId);
}

export function heartIcon(selected) {
  return `<svg viewBox="0 0 24 24" fill="${selected ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
}

export function syncFavoriteButtons() {
  document.querySelectorAll("[data-favorite-id]").forEach((button) => {
    const selected = isFavorite(button.dataset.favoriteId);
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.innerHTML = heartIcon(selected);
  });
}

// یک بار در راه‌اندازی صدا زده می‌شود؛ کلیک روی قلب را مدیریت می‌کند
export function initFavoriteButtons() {
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-favorite-id]");
    if (!button) return;
    if (!isLoggedIn()) {
      window.location.hash = "/auth";
      return;
    }
    await toggleFavorite(button.dataset.favoriteId);
    syncFavoriteButtons();
  });
}