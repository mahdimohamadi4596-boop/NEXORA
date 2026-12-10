// سبد خرید: کاربر وارد شده روی سرور، مهمان در localStorage
import { request, getToken } from "./api.js";

const STORAGE_KEY = "nexora-cart";
const PROMO_KEY = "nexora-promo";
export const PROMO_PERCENT = 10;

// کش سبد کاربر وارد شده؛ با هر تغییر به‌روز می‌شود تا getCart همگام بماند
let serverCart = null;

// ---------- مهمان: localStorage ----------
function localItems() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function saveLocal(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// ---------- وضعیت ورود ----------
function loggedIn() {
  return Boolean(getToken());
}

// ---------- همگام‌سازی سبد با سرور ----------
// سبد سرور شامل جزئیات است؛ برای سازگاری با صفحه‌های قبلی، فقط شناسه و تعداد را نگه می‌داریم
function fromServer(cart) {
  return cart.items.map((line) => ({ id: line.product_id, qty: line.qty }));
}

async function refreshServerCart() {
  const cart = await request("/cart");
  serverCart = cart;
  updateCartBadge();
  return cart;
}

// ---------- API عمومی (همه ناهمگام) ----------
export async function syncCart() {
  if (loggedIn()) {
    await refreshServerCart();
  }
}

export function getCart() {
  if (loggedIn()) {
    return serverCart ? fromServer(serverCart) : [];
  }
  return localItems();
}

export async function addToCart(productId, quantity = 1) {
  if (loggedIn()) {
    serverCart = await request("/cart/items", {
      method: "POST",
      body: { product_id: Number(productId), qty: quantity },
    });
    updateCartBadge();
    return;
  }

  const items = localItems();
  const existing = items.find((item) => item.id === productId);
  if (existing) {
    existing.qty += quantity;
  } else {
    items.push({ id: productId, qty: quantity });
  }
  saveLocal(items);
  updateCartBadge();
}

export async function setQuantity(productId, quantity) {
  if (loggedIn()) {
    if (quantity < 1) return removeFromCart(productId);
    serverCart = await request(`/cart/items/${Number(productId)}`, {
      method: "PATCH",
      body: { qty: quantity },
    });
    updateCartBadge();
    return;
  }

  const items = localItems()
    .map((item) => (item.id === productId ? { ...item, qty: quantity } : item))
    .filter((item) => item.qty > 0);
  saveLocal(items);
  updateCartBadge();
}

export async function removeFromCart(productId) {
  if (loggedIn()) {
    serverCart = await request(`/cart/items/${Number(productId)}`, { method: "DELETE" });
    updateCartBadge();
    return;
  }

  saveLocal(localItems().filter((item) => item.id !== productId));
  updateCartBadge();
}

// شمارنده سبد را در همه جاهایی که کلاس cart-count دارند به‌روز می‌کند
export function updateCartBadge() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
    el.hidden = count === 0;
  });
}

// ---------- کد تخفیف ----------
// کاربر وارد شده: کد روی سرور ذخیره می‌شود؛ مهمان: در localStorage
export function getPromo() {
  if (loggedIn()) {
    return serverCart?.promo_code
      ? { applied: true, code: serverCart.promo_code }
      : { applied: false, code: "" };
  }
  try {
    const saved = JSON.parse(localStorage.getItem(PROMO_KEY) ?? "null");
    return saved?.applied ? saved : { applied: false, code: "" };
  } catch {
    return { applied: false, code: "" };
  }
}

export async function setPromo(code) {
  if (loggedIn()) {
    serverCart = await request("/cart/promo", { method: "PUT", body: { code } });
    return;
  }
  localStorage.setItem(PROMO_KEY, JSON.stringify({ applied: true, code }));
}

export async function clearPromo() {
  if (loggedIn()) {
    serverCart = await request("/cart/promo", { method: "DELETE" });
    return;
  }
  localStorage.removeItem(PROMO_KEY);
}

// ---------- ادغام سبد مهمان بعد از ورود ----------
// اقلام سبد مهمان یک‌به‌یک به سرور اضافه و سپس محلی پاک می‌شوند
export async function mergeGuestCart() {
  const guest = localItems();
  if (!guest.length) {
    await refreshServerCart();
    return;
  }

  for (const item of guest) {
    serverCart = await request("/cart/items", {
      method: "POST",
      body: { product_id: Number(item.id), qty: item.qty },
    });
  }

  localStorage.removeItem(STORAGE_KEY);
  updateCartBadge();
}