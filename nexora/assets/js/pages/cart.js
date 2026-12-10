// صفحه سبد خرید: نمایش محصولات، تغییر تعداد، حذف، خلاصه سفارش و کد تخفیف نمایشی
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import {
  getCart,
  setQuantity,
  removeFromCart,
  updateCartBadge,
  getPromo,
  setPromo,
  clearPromo,
  PROMO_PERCENT,
} from "../core/cart.js";
import { productImage } from "../components/image.js";
import { productCard } from "../components/product-card.js";
import { button, errorBox, sectionTitle, skeletonCart } from "../components/ui.js";

const SHIPPING_COST = 45000;
const PROMO_CODE = "NEXORA10";

let catalog = null;
let promo = restorePromo();

export async function renderCart() {
  setView(skeletonCart());

  try {
    catalog = await loadCatalog();
    draw();
  } catch (error) {
    setView(errorBox(error.message));
  }
}

// محصولات سبد را به اطلاعات کامل محصول وصل می‌کند
function buildLines() {
  const { products, labels } = catalog;

  return getCart()
    .map((item) => {
      const product = products.find((p) => p.id === item.id);
      if (!product) return null;

      const available = product.stock > 0;
      return {
        product,
        label: labels[product.category] ?? "",
        qty: available ? Math.min(item.qty, product.stock) : item.qty,
        available,
      };
    })
    .filter(Boolean);
}

function totals(lines) {
  const subtotal = lines
    .filter((line) => line.available)
    .reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const discount = promo.applied ? Math.round((subtotal * PROMO_PERCENT) / 100) : 0;
  const shipping = lines.some((line) => line.available) ? SHIPPING_COST : 0;

  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

function lineMarkup({ product, label, qty, available }) {
  const lineTotal = available ? formatPrice(product.price * qty) : "—";

  return `
    <article class="cart-line ${available ? "" : "is-unavailable"}" data-id="${product.id}">
      <div class="cart-thumb">${productImage({ src: product.image, alt: product.name, label })}</div>
      <div class="cart-info">
        <p class="cart-cat">${escapeHtml(label)}</p>
        <h3>${escapeHtml(product.name)}</h3>
        <p class="cart-unit">${formatPrice(product.price)}</p>
        ${available ? "" : `<span class="badge badge-danger">ناموجود</span>`}
      </div>
      <div class="cart-actions">
        <div class="qty-control">
          <button type="button" class="qty-btn" data-action="minus" aria-label="کم کردن تعداد"
                  ${available && qty > 1 ? "" : "disabled"}>−</button>
          <span class="qty-value">${formatNumber(qty)}</span>
          <button type="button" class="qty-btn" data-action="plus" aria-label="افزایش تعداد"
                  ${available && qty < product.stock ? "" : "disabled"}>+</button>
        </div>
        <p class="cart-line-total">${lineTotal}</p>
        <button type="button" class="cart-remove" data-action="remove">حذف</button>
      </div>
    </article>
  `;
}

function draw() {
  const lines = buildLines();
  updateCartBadge();

  const suggestions = [...catalog.products]
    .filter((p) => !lines.some((line) => line.product.id === p.id))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);

  const suggestionsBlock = `
    <section class="cart-suggest">
      <div class="cart-suggest-box">
        ${sectionTitle("شاید به این محصولات هم نیاز داشته باشید")}
        <div class="product-grid">
          ${suggestions.map((p) => productCard(p, catalog.labels[p.category])).join("")}
        </div>
      </div>
    </section>
  `;

  if (!lines.length) {
    setView(`
      <div class="cart-root">
        <section class="cart-empty">
          <h1>سبد خرید شما خالی است</h1>
          <p>محصولات مورد نظر را از فروشگاه به سبد اضافه کنید.</p>
          ${button({ label: "بازگشت به فروشگاه", href: "#/products" })}
        </section>
        ${suggestionsBlock}
      </div>
    `);
    bindCart();
    return;
  }

  const { subtotal, discount, shipping, total } = totals(lines);

  setView(`
    <div class="cart-root">
      <section class="cart-page">
        <h1 class="cart-title">سبد خرید</h1>
        <div class="cart-layout">
          <div class="cart-main">
          <div class="cart-items">
            ${lines.map(lineMarkup).join("")}
          </div>
          <aside class="cart-summary">
            <h2>خلاصه سفارش</h2>
            <div class="summary-rows">
              <div><span>جمع کالاها</span><strong>${formatPrice(subtotal)}</strong></div>
              ${discount ? `<div class="is-discount"><span>تخفیف ${formatNumber(PROMO_PERCENT)}٪</span><strong>−${formatPrice(discount)}</strong></div>` : ""}
              <div><span>هزینه ارسال (یک‌بار)</span><strong>${formatPrice(shipping)}</strong></div>
            </div>
            <div class="summary-total">
              <span>مبلغ نهایی</span>
              <strong>${formatPrice(total)}</strong>
            </div>
            <div class="promo-box">
              <label for="promo-input">کد تخفیف</label>
              <div class="promo-row">
                <input id="promo-input" type="text" class="promo-input" autocomplete="off"
                       placeholder="کد تخفیف" value="${escapeHtml(promo.code)}">
                <button type="button" class="promo-apply" data-action="promo">اعمال</button>
              </div>
              <p class="promo-msg ${promo.type}">${escapeHtml(promo.text)}</p>
            </div>
            <a href="#/checkout" class="btn btn-primary btn-md checkout-btn">ادامه خرید</a>
          </aside>
          </div>
          <aside class="cart-sidebar" aria-label="تبلیغ">
            <video class="cart-promo-video" autoplay muted loop playsinline preload="metadata"
                   poster="assets/images/banners/cart-promo-poster.webp">
              <source src="assets/videos/cart-promo.mp4" type="video/mp4">
            </video>
            <section class="cart-prime">
              <header class="cart-prime-head">
                <span class="cart-prime-logo">NEXORA <em>Prime</em></span>
              </header>
              <ul class="cart-prime-list">
                <li>
                  <span class="cart-prime-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>
                  </span>
                  <div><strong>ارسال رایگان</strong><span>به مدت ۱ ماه</span></div>
                </li>
                <li>
                  <span class="cart-prime-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>
                  </span>
                  <div><strong>تحویل سریع</strong><span>در ۲ روز</span></div>
                </li>
                <li>
                  <span class="cart-prime-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>
                  </span>
                  <div><strong>خرید اقساطی</strong><span>با شرایط نمایشی</span></div>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </section>
      ${suggestionsBlock}
    </div>
  `);

  bindCart();
}

function restorePromo() {
  const saved = getPromo();
  return saved.applied
    ? { applied: true, code: saved.code, type: "is-success", text: `کد تخفیف ${formatNumber(PROMO_PERCENT)}٪ اعمال شد.` }
    : { applied: false, code: "", type: "", text: "" };
}

async function applyPromo(root) {
  const code = root.querySelector(".promo-input").value.trim().toUpperCase();

  if (!code) {
    promo = { applied: false, code: "", type: "is-error", text: "کد تخفیف را وارد کنید." };
    await clearPromo();
  } else if (code === PROMO_CODE) {
    promo = {
      applied: true,
      code,
      type: "is-success",
      text: `کد تخفیف ${formatNumber(PROMO_PERCENT)}٪ اعمال شد.`,
    };
    await setPromo(code);
  } else {
    promo = { applied: false, code, type: "is-error", text: "کد تخفیف معتبر نیست." };
    await clearPromo();
  }

  draw();
}

function bindCart() {
  const root = document.querySelector(".cart-root");
  if (!root) return;

  root.addEventListener("click", (event) => {
    const control = event.target.closest("[data-action]");
    if (!control) return;

    if (control.dataset.action === "promo") {
      applyPromo(root);
      return;
    }

    const id = Number(control.closest("[data-id]").dataset.id);
    const item = getCart().find((entry) => entry.id === id);
    const product = catalog.products.find((p) => p.id === id);
    if (!item || !product) return;

    if (control.dataset.action === "plus") {
      setQuantity(id, Math.min(item.qty + 1, product.stock));
    } else if (control.dataset.action === "minus") {
      setQuantity(id, item.qty - 1);
    } else if (control.dataset.action === "remove") {
      removeFromCart(id);
    }

    draw();
  });

  // Enter در کادر کد تخفیف هم آن را اعمال کند
  root.querySelector(".promo-input")?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") applyPromo(root);
  });
}