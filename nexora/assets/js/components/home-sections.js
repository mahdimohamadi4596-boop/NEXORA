// بخش‌های صفحه خانه: هر بخش داخل کادر مخصوص خود با دکمه «مشاهده همه»
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import { productCard } from "./product-card.js";
import { productImage } from "./image.js";

const ITEM_COUNT = 5;

// قالب مشترک کادرها: عنوان و دکمه در هدر، محتوا در بدنه
export function boxSection({ variant, title, subtitle = "", href, body }) {
  return `
    <section class="page-section home-block">
      <div class="home-box box-${variant}">
        <header class="box-header">
          <div class="box-titles">
            <h2>${escapeHtml(title)}</h2>
            ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
          </div>
        </header>
        ${body}
      </div>
    </section>
  `;
}

function roundPrice(value) {
  return Math.round(value / 1000) * 1000;
}

export function bestSellersSection(products, labels) {
  const items = [...products]
    .sort((a, b) => b.sold - a.sold)
    .slice(0, ITEM_COUNT);

  return boxSection({
    variant: "sales",
    title: "پرفروش‌ترین‌ها",
    subtitle: "محبوب‌ترین انتخاب‌های مشتریان NEXORA",
    href: "#/products",
    body: `
      <div class="product-grid ranked-grid">
        ${items.map((product) => productCard(product, labels[product.category])).join("")}
      </div>
    `,
  });
}

export function newArrivalsSection(products, labels) {
  const items = products
    .filter((product) => product.is_new)
    .slice(0, ITEM_COUNT);

  return boxSection({
    variant: "new",
    title: "جدیدترین ورودی‌ها",
    subtitle: "تازه به فروشگاه اضافه شده‌اند",
    href: "#/products",
    body: `
      <div class="product-grid">
        ${items.map((product) => productCard(product, labels[product.category])).join("")}
      </div>
    `,
  });
}

function featuredCard(product, label) {
  const hasDiscount = product.discount_percent > 0;
  const oldPrice = hasDiscount
    ? roundPrice(product.price / (1 - product.discount_percent / 100))
    : null;

  return `
    <article class="product-card featured-card">
      <a href="#/product/${product.id}" class="product-card-link">
        ${productImage({ src: product.image, alt: product.name, label })}
        ${hasDiscount ? `<span class="discount-badge">${formatNumber(product.discount_percent)}٪ تخفیف</span>` : ""}
        <div class="product-card-body">
          <p class="product-category">${escapeHtml(label)}</p>
          <h3 class="product-name">${escapeHtml(product.name)}</h3>
          <div class="product-meta">
            <span class="product-price">${formatPrice(product.price)}</span>
          </div>
          ${oldPrice ? `<p class="old-price">${formatPrice(oldPrice)}</p>` : ""}
        </div>
      </a>
    </article>
  `;
}

export function featuredSection(products, labels) {
  const items = products
    .filter((product) => product.is_featured)
    .slice(0, ITEM_COUNT);

  return boxSection({
    variant: "featured",
    title: "پیشنهادهای ویژه",
    subtitle: "انتخاب‌های منتخب با قیمت‌های تخفیف‌دار",
    href: "#/products",
    body: `
      <div class="featured-grid">
        ${items.map((product) => featuredCard(product, labels[product.category])).join("")}
      </div>
    `,
  });
}

function promoCard(promo) {
  return `
    <a href="${escapeHtml(promo.href)}" class="promo-card">
      <div class="promo-media">
        <img src="${escapeHtml(promo.image)}" alt="${escapeHtml(promo.title)}" loading="lazy" onerror="this.remove()">
      </div>
      <div class="promo-content">
        <span class="promo-tag">${escapeHtml(promo.tag)}</span>
        <h3>${escapeHtml(promo.title)}</h3>
        <p>${escapeHtml(promo.subtitle)}</p>
      </div>
    </a>
  `;
}

export function promoSection(promotions) {
  return boxSection({
    variant: "promo",
    title: "تخفیف‌های ویژه",
    subtitle: "دسته‌های منتخب با قیمت بهتر",
    href: "#/categories",
    body: `
      <div class="promo-grid">
        ${promotions.map(promoCard).join("")}
      </div>
    `,
  });
}