// سفارش‌ها: ثبت، پیگیری، فهرست و لغو از بک‌اند
import { request } from "./api.js";

export const STATUSES = [
  "ثبت شده",
  "در حال پردازش",
  "آماده ارسال",
  "ارسال شده",
  "تحویل داده شده",
];

// ثبت سفارش از سبد کاربر وارد شده؛ بک‌اند سبد را خالی می‌کند
export async function createOrder(payload) {
  return request("/orders", { method: "POST", body: payload });
}

export async function findOrder(code) {
  return request(`/orders/${encodeURIComponent(String(code).trim().toUpperCase())}`);
}

export async function getOrders() {
  return request("/orders");
}

export async function cancelOrder(code) {
  return request(`/orders/${encodeURIComponent(code)}/cancel`, { method: "POST" });
}

// وضعیت سفارش از بک‌اند می‌آید (status_index و status_label)
export function orderStatus(order) {
  return order.status_index;
}