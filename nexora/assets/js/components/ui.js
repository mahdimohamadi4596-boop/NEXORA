// کامپوننت‌های عمومی رابط کاربری
import { escapeHtml } from "../core/utils.js";

export function button({ label, href = "#", variant = "primary", size = "md" }) {
  return `<a href="${escapeHtml(href)}" class="btn btn-${variant} btn-${size}">${escapeHtml(label)}</a>`;
}

export function badge(label, tone = "neutral") {
  return `<span class="badge badge-${tone}">${escapeHtml(label)}</span>`;
}

export function sectionTitle(title, subtitle = "") {
  return `
    <header class="section-title">
      <h2>${escapeHtml(title)}</h2>
      ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
    </header>
  `;
}

export function errorBox(message) {
  return `<div class="empty-state is-error"><p>${escapeHtml(message)}</p></div>`;
}

export function loadingBox() {
  return `<div class="empty-state"><p>در حال بارگذاری...</p></div>`;
}

// ===== اسکلتون بارگذاری: ساختار صفحه را به‌صورت شیشه‌ای و محو نشان می‌دهد =====
const skCard = () => `
  <div class="sk-card">
    <div class="sk sk-img"></div>
    <div class="sk-body">
      <div class="sk sk-line sk-w-60"></div>
      <div class="sk sk-line"></div>
      <div class="sk sk-line sk-w-40"></div>
    </div>
  </div>
`;

const skGrid = (count = 5) =>
  `<div class="sk-grid">${Array.from({ length: count }, skCard).join("")}</div>`;

export function skeletonHome() {
  const cats = Array.from({ length: 5 }, () => `<div class="sk sk-cat"></div>`).join("");

  return `
    <div class="sk-page" aria-busy="true" aria-label="در حال بارگذاری">
      <div class="sk sk-hero"></div>
      <div class="sk-block">
        <div class="sk sk-title"></div>
        <div class="sk-cats">${cats}</div>
      </div>
      <div class="sk-block">
        <div class="sk sk-title"></div>
        ${skGrid(5)}
      </div>
      <div class="sk-block">
        <div class="sk sk-title"></div>
        ${skGrid(5)}
      </div>
    </div>
  `;
}

export function skeletonProducts() {
  return `
    <div class="sk-page sk-products" aria-busy="true" aria-label="در حال بارگذاری">
      <div class="sk-toolbar">
        <div class="sk sk-title"></div>
        <div class="sk sk-pill"></div>
      </div>
      <div class="sk-layout">
        <div class="sk sk-sidebar"></div>
        <div>${skGrid(5)}</div>
      </div>
    </div>
  `;
}

export function skeletonCategories() {
  const cards = Array.from(
    { length: 8 },
    () => `
      <div class="sk-cat-card">
        <div class="sk sk-cat-icon"></div>
        <div class="sk sk-line sk-w-60"></div>
      </div>
    `
  ).join("");

  return `
    <div class="sk-page" aria-busy="true" aria-label="در حال بارگذاری">
      <div class="sk-block">
        <div class="sk sk-title"></div>
        <div class="sk-cat-grid">${cards}</div>
      </div>
    </div>
  `;
}
// اسکلتون صفحه جزئیات محصول: گالری، اطلاعات، فروشندگان و نظرات
export function skeletonProduct() {
  const reviews = Array.from(
    { length: 3 },
    () => `<div class="sk-review"><div class="sk sk-avatar"></div><div class="sk-review-lines"><div class="sk sk-line sk-w-40"></div><div class="sk sk-line"></div></div></div>`
  ).join("");

  return `
    <div class="sk-page sk-product" aria-busy="true" aria-label="در حال بارگذاری">
      <div class="sk sk-line sk-w-40 sk-crumb"></div>
      <div class="sk-product-top">
        <div class="sk sk-gallery"></div>
        <div class="sk-info">
          <div class="sk sk-line sk-w-40"></div>
          <div class="sk sk-line sk-w-60 sk-h-lg"></div>
          <div class="sk sk-line"></div>
          <div class="sk sk-line sk-w-60"></div>
          <div class="sk sk-pill sk-price"></div>
          <div class="sk sk-btn"></div>
          <div class="sk sk-box"></div>
        </div>
      </div>
      <div class="sk-block">
        <div class="sk sk-title"></div>
        <div class="sk sk-box sk-box-tall"></div>
      </div>
      <div class="sk-block">
        <div class="sk sk-title"></div>
        <div class="sk-reviews">${reviews}</div>
      </div>
    </div>
  `;
}

// اسکلتون سبد خرید: لیست محصولات و خلاصه سفارش
export function skeletonCart() {
  const lines = Array.from(
    { length: 3 },
    () => `
      <div class="sk-cart-line">
        <div class="sk sk-cart-thumb"></div>
        <div class="sk-cart-info">
          <div class="sk sk-line sk-w-60"></div>
          <div class="sk sk-line sk-w-40"></div>
        </div>
        <div class="sk sk-line sk-w-40"></div>
      </div>
    `
  ).join("");

  return `
    <div class="sk-page sk-cart" aria-busy="true" aria-label="در حال بارگذاری">
      <div class="sk sk-title"></div>
      <div class="sk-cart-layout">
        <div class="sk-cart-items">${lines}</div>
        <div class="sk sk-cart-summary"></div>
      </div>
    </div>
  `;
}
// اسکلتون صفحه تسویه‌حساب: فرم، روش پرداخت و خلاصه سفارش
export function skeletonCheckout() {
  const fields = Array.from({ length: 4 }, () => `<div class="sk sk-field"></div>`).join("");
  const pays = Array.from({ length: 3 }, () => `<div class="sk sk-pay"></div>`).join("");

  return `
    <div class="sk-page sk-checkout" aria-busy="true" aria-label="در حال بارگذاری">
      <div class="sk sk-title"></div>
      <div class="sk-checkout-layout">
        <div class="sk-checkout-form">
          <div class="sk-ck-card">
            <div class="sk sk-line sk-w-40"></div>
            <div class="sk-ck-grid">${fields}</div>
          </div>
          <div class="sk-ck-card">
            <div class="sk sk-line sk-w-40"></div>
            <div class="sk-ck-grid">${fields}</div>
          </div>
          <div class="sk-ck-card">
            <div class="sk sk-line sk-w-40"></div>
            <div class="sk-pay-grid">${pays}</div>
          </div>
        </div>
        <div class="sk-checkout-side">
          <div class="sk sk-gallery-sk"></div>
          <div class="sk sk-summary-sk"></div>
        </div>
      </div>
    </div>
  `;
}