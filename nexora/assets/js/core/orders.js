// ثبت سفارش نمایشی و پیگیری آن (فقط در مرورگر همین کاربر ذخیره می‌شود)
const STORAGE_KEY = "nexora-orders";
const STEP_MINUTES = 2;
const SUCCESS_RATE = 0.8;

export const STATUSES = [
  "ثبت شده",
  "در حال پردازش",
  "آماده ارسال",
  "ارسال شده",
  "تحویل داده شده",
];

export function getOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

// کد پیگیری: NX- و ۸ رقم تصادفی که در همین مرورگر تکراری نباشد
function newCode(existing) {
  let code;
  do {
    code = `NX-${Math.floor(10000000 + Math.random() * 90000000)}`;
  } while (existing.some((order) => order.code === code));
  return code;
}

export function createOrder(data) {
  const orders = getOrders();
  const order = { ...data, code: newCode(orders), createdAt: Date.now() };
  saveOrders([order, ...orders]);
  return order;
}

export function findOrder(code) {
  const normalized = String(code).trim().toUpperCase();
  return getOrders().find((order) => order.code === normalized) ?? null;
}

// وضعیت شبیه‌سازی‌شده بر اساس زمان گذشته از ثبت سفارش
export function orderStatus(order) {
  const minutes = (Date.now() - order.createdAt) / 60000;
  return Math.min(STATUSES.length - 1, Math.floor(minutes / STEP_MINUTES));
}

export function randomPaymentSuccess() {
  return Math.random() < SUCCESS_RATE;
}
// لغو سفارش: وضعیت را قرمز می‌کند و پیگیری را متوقف نمی‌کند
export function cancelOrder(code) {
  const orders = getOrders().map((order) =>
    order.code === code ? { ...order, cancelled: true } : order
  );
  saveOrders(orders);
}