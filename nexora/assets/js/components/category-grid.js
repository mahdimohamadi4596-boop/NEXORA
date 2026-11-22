// کارت‌های دسته‌بندی (فقط آیکون و نام) با عنوان داخل کادر شیشه‌ای
import { escapeHtml } from "../core/utils.js";
import { categoryIcon } from "./category-icons.js";

function categoryItems(categories) {
  return categories
    .map(
      (category) => `
        <a href="#/category/${escapeHtml(category.slug)}" class="category-card"
           title="${escapeHtml(category.label)}">
          <span class="category-icon">${categoryIcon(category.slug)}</span>
          <span class="category-name">${escapeHtml(category.label)}</span>
          <span class="category-go">مشاهده</span>
        </a>
      `
    )
    .join("");
}

function glassTitle(title, subtitle) {
  if (!title) return "";
  return `
    <header class="glass-title">
      <h2>${escapeHtml(title)}</h2>
      ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
    </header>
  `;
}

// نمایش همه دسته‌ها در یک گرید (صفحه همه دسته‌ها)
export function categoryGrid(categories, { title = "", subtitle = "" } = {}) {
  return `
    <div class="glass-panel">
      ${glassTitle(title, subtitle)}
      <div class="category-grid">${categoryItems(categories)}</div>
    </div>
  `;
}

// نمایش اسلایدی: ۴ دسته در هر لحظه (صفحه خانه)
export function categorySlider(categories, { title = "", subtitle = "" } = {}) {
  return `
    <div class="glass-panel category-slider">
      ${glassTitle(title, subtitle)}
      <div class="category-row">
        <button class="slider-arrow slider-prev" aria-label="دسته‌های قبلی">&#10095;</button>
        <div class="category-viewport">
          <div class="category-track">${categoryItems(categories)}</div>
        </div>
        <button class="slider-arrow slider-next" aria-label="دسته‌های بعدی">&#10094;</button>
      </div>
    </div>
  `;
}