// کارت محصول: قلب علاقه‌مندی بالا-راست، مقایسه بالا-چپ، ستاره و قیمت پایین‌چپ، موجودی کنار قیمت
import { escapeHtml, formatPrice } from "../core/utils.js";
import { productImage } from "./image.js";
import { badge } from "./ui.js";
import { isComparing, toggleIcon } from "./compare.js";
import { isFavorite, heartIcon } from "../core/user.js";

const STAR_PATH = "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z";

function miniStars(rating) {
  const filled = Math.round(rating);
  return Array.from(
    { length: 5 },
    (_, i) =>
      `<svg class="mini-star ${i < filled ? "is-on" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`
  ).join("");
}

function ratingMarkup(product) {
  if (!product.rating) return "";
  return `<span class="mini-stars" title="امتیاز از ۵">${miniStars(product.rating)}</span>`;
}

// فوتر کارت: موجودی و قیمت با ستاره. در کارت‌های دیگر (مثل پیشنهادهای ویژه) هم استفاده می‌شود
export function cardFoot(product) {
  const inStock = product.stock > 0;

  return `
    <div class="card-foot">
      ${inStock ? badge("موجود", "success") : badge("ناموجود", "danger")}
      <div class="card-price-block">
        ${ratingMarkup(product)}
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
    </div>
  `;
}

function compareToggle(product) {
  const selected = isComparing(product.id);
  return `
    <button type="button" class="compare-toggle ${selected ? "is-selected" : ""}"
            data-compare-id="${product.id}" aria-pressed="${selected}"
            aria-label="افزودن به مقایسه" title="افزودن به مقایسه">
      ${toggleIcon(selected)}
    </button>
  `;
}

function favoriteToggle(product) {
  const selected = isFavorite(product.id);
  return `
    <button type="button" class="favorite-toggle ${selected ? "is-selected" : ""}"
            data-favorite-id="${product.id}" aria-pressed="${selected}"
            aria-label="افزودن به علاقه‌مندی‌ها" title="علاقه‌مندی">
      ${heartIcon(selected)}
    </button>
  `;
}

export function productCard(product, categoryLabel = "") {
  return `
    <article class="product-card">
      ${compareToggle(product)}
      ${favoriteToggle(product)}
      <a href="#/product/${product.id}" class="product-card-link">
        ${productImage({ src: product.image, alt: product.name, label: categoryLabel })}
        <div class="product-card-body">
          <p class="product-category">${escapeHtml(categoryLabel)}</p>
          <h3 class="product-name">${escapeHtml(product.name)}</h3>
          ${cardFoot(product)}
        </div>
      </a>
    </article>
  `;
}