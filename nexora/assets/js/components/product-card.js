// کارت محصول
import { escapeHtml, formatPrice } from "../core/utils.js";
import { productImage } from "./image.js";
import { badge } from "./ui.js";

export function productCard(product, categoryLabel = "") {
  const inStock = product.stock > 0;

  return `
    <article class="product-card">
      <a href="#/product/${product.id}" class="product-card-link">
        ${productImage({ src: product.image, alt: product.name, label: categoryLabel })}
        <div class="product-card-body">
          <p class="product-category">${escapeHtml(categoryLabel)}</p>
          <h3 class="product-name">${escapeHtml(product.name)}</h3>
          <div class="product-meta">
            <span class="product-price">${formatPrice(product.price)}</span>
            ${inStock ? badge("موجود", "success") : badge("ناموجود", "danger")}
          </div>
        </div>
      </a>
    </article>
  `;
}