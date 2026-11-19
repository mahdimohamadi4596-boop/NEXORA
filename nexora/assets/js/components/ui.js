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