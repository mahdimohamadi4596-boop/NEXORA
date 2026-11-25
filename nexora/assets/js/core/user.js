// وضعیت کاربر، پروفایل، آدرس‌ها و علاقه‌مندی‌ها (نمایشی و فقط در مرورگر)
// در مرحله بک‌اند، این توابع به API متصل می‌شوند.
const SESSION_KEY = "nexora-session";
const PROFILE_KEY = "nexora-profile";
const ADDRESS_KEY = "nexora-addresses";
const FAV_KEY = "nexora-favorites";

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- ورود (نمایشی) ----------
export function isLoggedIn() {
  return Boolean(read(SESSION_KEY, null));
}

export function login(profile) {
  write(SESSION_KEY, { loggedAt: Date.now() });
  saveProfile(profile);
  window.dispatchEvent(new Event("session-change"));
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("session-change"));
}

// ---------- پروفایل ----------
export function getProfile() {
  return read(PROFILE_KEY, { firstName: "", lastName: "", phone: "", email: "" });
}

export function saveProfile(profile) {
  write(PROFILE_KEY, { ...getProfile(), ...profile });
}

// ---------- آدرس‌ها ----------
export function getAddresses() {
  return read(ADDRESS_KEY, []);
}

export function addAddress(address) {
  write(ADDRESS_KEY, [{ ...address, id: Date.now() }, ...getAddresses()]);
}

export function removeAddress(id) {
  write(ADDRESS_KEY, getAddresses().filter((item) => item.id !== id));
}

// ---------- علاقه‌مندی‌ها ----------
export function getFavorites() {
  return read(FAV_KEY, []).map(Number);
}

export function isFavorite(id) {
  return getFavorites().includes(Number(id));
}

export function toggleFavorite(id) {
  const numId = Number(id);
  const list = getFavorites();
  const next = list.includes(numId) ? list.filter((x) => x !== numId) : [...list, numId];
  write(FAV_KEY, next);
  window.dispatchEvent(new Event("favorites-change"));
  return next.includes(numId);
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

// یک بار در راه‌اندازی صدا زده می‌شود؛ کلیک روی هر قلب را مدیریت می‌کند
export function initFavoriteButtons() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite-id]");
    if (!button) return;
    toggleFavorite(button.dataset.favoriteId);
    syncFavoriteButtons();
  });
}
// ===== دسترس‌پذیری: ذخیره‌ی گزینه‌های فعال کاربر (نمایشی، در مرورگر) =====
const ACCESS_KEY = "nexora-accessibility";

export const ACCESSIBILITY_OPTIONS = [
  { key: "hearing", label: "کم‌شنوا یا ناشنوا" },
  { key: "vision", label: "کم‌بینا یا نابینا" },
  { key: "mobility", label: "محدودیت حرکتی" },
  { key: "speech", label: "اختلال گفتاری" },
];

export function getAccessibility() {
  const saved = read(ACCESS_KEY, {});
  return Object.fromEntries(
    ACCESSIBILITY_OPTIONS.map((option) => [option.key, Boolean(saved[option.key])])
  );
}

export function saveAccessibility(value) {
  write(ACCESS_KEY, value);
}