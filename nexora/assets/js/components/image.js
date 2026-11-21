// تصویر محصول با Placeholder طراحی‌شده
// وقتی عکس بارگذاری شود، Placeholder پنهان می‌شود.
// اگر عکس بارگذاری نشود، تگ img حذف می‌شود و Placeholder دیده می‌شود.
import { escapeHtml } from "../core/utils.js";

export function productImage({ src, alt, label }) {
  const image = src
    ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy"
         onload="this.closest('.product-image').classList.add('has-image')"
         onerror="this.remove()">`
    : "";

  return `
    <div class="product-image">
      <div class="product-placeholder" aria-hidden="true">
        <span>${escapeHtml(label)}</span>
      </div>
      ${image}
    </div>
  `;
}