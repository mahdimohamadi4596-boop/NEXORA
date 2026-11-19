// ابزارهای کمکی مشترک

export function formatNumber(value) {
  return new Intl.NumberFormat("fa-IR").format(value);
}

export function formatPrice(value) {
  return `${formatNumber(value)} تومان`;
}

// جلوگیری از تزریق HTML هنگام نمایش متن‌های داینامیک
export function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}