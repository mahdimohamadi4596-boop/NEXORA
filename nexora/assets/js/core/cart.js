// منطق سبد خرید با ذخیره در localStorage (فقط در مرورگر همین کاربر)
const STORAGE_KEY = "nexora-cart";

export function getCart() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  updateCartBadge();
}

export function addToCart(productId, quantity, maxStock) {
  const items = getCart();
  const existing = items.find((item) => item.id === productId);

  if (existing) {
    existing.qty = Math.min(existing.qty + quantity, maxStock);
  } else {
    items.push({ id: productId, qty: Math.min(quantity, maxStock) });
  }

  saveCart(items);
}

export function setQuantity(productId, quantity) {
  const items = getCart()
    .map((item) => (item.id === productId ? { ...item, qty: quantity } : item))
    .filter((item) => item.qty > 0);
  saveCart(items);
}

export function removeFromCart(productId) {
  saveCart(getCart().filter((item) => item.id !== productId));
}

// شمارنده سبد را در همه جاهایی که کلاس cart-count دارند به‌روز می‌کند
export function updateCartBadge() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
    el.hidden = count === 0;
  });
}