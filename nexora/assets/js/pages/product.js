// صفحه جزئیات محصول: گالری، مشخصات، فروشندگان، نظرات و محصولات مشابه
import { loadCatalog, loadReviews } from "../core/data.js";
import { setView } from "../core/router.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import { addToCart } from "../core/cart.js";
import { isFavorite, heartIcon } from "../core/user.js";
import { productCard } from "../components/product-card.js";
import { productImage } from "../components/image.js";
import { badge, errorBox, sectionTitle, skeletonProduct } from "../components/ui.js";
import { renderNotFound } from "./not-found.js";

// نام فارسی کلیدهای مشخصات (کلیدهای ناشناخته همان نام انگلیسی را نشان می‌دهند)
const SPEC_LABELS = {
  brand: "برند", connection: "اتصال", dpi: "DPI", sensor: "سنسور", buttons: "تعداد دکمه",
  lighting: "نورپردازی", switch_type: "نوع سوئیچ", layout: "چیدمان", key_count: "تعداد کلید",
  size: "ابعاد", surface: "سطح", base: "کف", driver: "درایور", anc: "حذف نویز فعال",
  battery_hours: "باتری (ساعت)", mic: "میکروفون", connector: "اتصال", cable_length: "طول کابل",
  power_w: "توان (وات)", channels: "کانال", standard: "استاندارد", speed_mbps: "سرعت (Mbps)",
  band: "باند", antennas: "آنتن", version: "نسخه", range_m: "برد (متر)", profile: "پروفایل",
  type: "نوع", ports: "تعداد پورت", hdmi: "HDMI", resolution: "وضوح", fps: "فریم بر ثانیه",
  pattern: "الگوی صدا", sample_rate: "نرخ نمونه‌برداری", material: "جنس", adjustable: "قابل تنظیم",
  length: "طول", power_delivery_w: "توان شارژ (وات)", capacity_mah: "ظرفیت (mAh)",
  output_w: "توان خروجی (وات)", interface: "رابط", formats: "فرمت‌ها", items: "تعداد اقلام",
  compatible: "سازگاری", pieces: "تعداد عدد", screens: "تعداد صفحه", max_size: "حداکثر اندازه",
  speed: "سرعت", category: "دسته",
};

// فروشندگان نمایشی (قیمت برای همه یکسان است)
const SELLERS = [
  { label: "فروشگاه NEXORA", stock: "موجود در انبار NEXORA (ارسال فوری)", rating: "عالی", warranty: "۲۴ ماه گارانتی NEXORA", isOwn: true },
  { label: "تکنولایف", stock: "موجود، ارسال در ۲ روز کاری", rating: "خوب", warranty: "گارانتی فروشنده" },
  { label: "دیجی‌کالا", stock: "موجود، ارسال در ۳ روز کاری", rating: "خوب", warranty: "گارانتی فروشنده" },
];


const USER_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`;

const STAR_PATH = "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z";

function primeMarkup() {
  const features = [
    {
      label: "ارسال رایگان",
      sub: "به مدت ۱ ماه",
      icon: `<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>`,
    },
    {
      label: "تحویل سریع",
      sub: "در ۲ روز",
      icon: `<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>`,
    },
    {
      label: "خرید اقساطی",
      sub: "با شرایط نمایشی",
      icon: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>`,
    },
  ];

  const items = features
    .map(
      (feature) => `
        <div class="prime-feature">
          <span class="prime-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${feature.icon}</svg>
          </span>
          <strong>${feature.label}</strong>
          <span>${feature.sub}</span>
        </div>
      `
    )
    .join("");

  return `
    <section class="prime-box" aria-label="NEXORA Prime">
      <header class="prime-head">
        <span class="prime-logo">NEXORA <em>Prime</em></span>
      </header>
      <div class="prime-features">${items}</div>
    </section>
  `;
}

function roundPrice(value) {
  return Math.round(value / 1000) * 1000;
}

function starsMarkup(rating) {
  return Array.from(
    { length: 5 },
    (_, i) => `<svg class="star ${i < rating ? "is-on" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`
  ).join("");
}

function formatDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function reviewCard(review) {
  const tagClass = review.buyer ? "is-buyer" : "is-viewer";
  const tagText = review.buyer ? "خریدار" : "بیننده";

  return `
    <article class="review-card">
      <header class="review-head">
        <div class="review-user">
          <span class="review-avatar">${USER_ICON}</span>
          <div>
            <div class="review-name-row">
              <strong>${escapeHtml(review.name)}</strong>
              <span class="review-tag ${tagClass}">${tagText}</span>
            </div>
            <div class="review-stars">${starsMarkup(review.rating)}</div>
          </div>
        </div>
        <time class="review-date">${formatDate(review.date)}</time>
      </header>
      <p class="review-text">${escapeHtml(review.text)}</p>
    </article>
  `;
}

function specsMarkup(specs) {
  const rows = Object.entries(specs)
    .filter(([, value]) => value !== "-" && value !== "")
    .map(([key, value]) => {
      const shown = typeof value === "number" ? formatNumber(value) : escapeHtml(value);
      return `<div class="spec-row"><dt>${escapeHtml(SPEC_LABELS[key] ?? key)}</dt><dd>${shown}</dd></div>`;
    })
    .join("");

  return `
    <section class="specs-section">
      <h3 class="info-heading">مشخصات فنی</h3>
      <dl class="spec-list">${rows}</dl>
      <div class="specs-footer">
        <button type="button" class="details-btn">جزئیات بیشتر</button>
      </div>
    </section>
  `;
}

function sellersMarkup(inStock, selected = 0) {
  const current = SELLERS[selected];

  const items = SELLERS.map(
      (seller, index) => `
      <li class="seller-item ${index === selected ? "is-selected" : ""}"
          data-index="${index}" data-label="${escapeHtml(seller.label)}"
          role="button" tabindex="0">
        <div class="seller-name">
          ${escapeHtml(seller.label)}
          ${index === selected ? `<span class="seller-tag">انتخاب شده</span>` : ""}
        </div>
        <p>${inStock ? escapeHtml(seller.stock) : "ناموجود"}</p>
        <p>ارزیابی عملکرد: <strong>${escapeHtml(seller.rating)}</strong></p>
        <p>${escapeHtml(seller.warranty)}</p>
      </li>
    `
  ).join("");

  return `
    <div class="seller-box">
      <button type="button" class="seller-toggle" aria-expanded="false">
        <span>فروشندگان: <strong>${escapeHtml(current.label)}</strong></span>
        <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9h12l-6 7z" fill="currentColor"/></svg>
      </button>
      <div class="seller-panel">
        <ul class="seller-list">${items}</ul>
      </div>
    </div>
  `;
}

function bindSellers() {
  const box = document.querySelector(".seller-box");
  if (!box) return;

  const toggle = box.querySelector(".seller-toggle");
  const toggleLabel = toggle.querySelector("strong");
  const panel = box.querySelector(".seller-panel");
  const list = box.querySelector(".seller-list");

  // ارتفاع لیست را تا لبه پایین عکس محصول محدود می‌کند، بقیه با اسکرول دیده می‌شود
  const fitToImage = () => {
    const gallery = document.querySelector(".product-gallery");
    if (!gallery) return;
    const available = gallery.getBoundingClientRect().bottom - panel.getBoundingClientRect().top;
    list.style.maxHeight = `${Math.max(120, Math.floor(available))}px`;
  };

  const open = () => {
    fitToImage();
    box.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
  };

  const close = () => {
    box.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    if (box.classList.contains("is-open")) {
      close();
    } else {
      open();
    }
  });

  window.addEventListener("resize", () => {
    if (box.classList.contains("is-open")) fitToImage();
  });

  box.querySelectorAll(".seller-item").forEach((item) => {
    const select = () => {
      box.querySelectorAll(".seller-item").forEach((el) => {
        el.classList.toggle("is-selected", el === item);
        el.querySelector(".seller-tag")?.remove();
      });
      item.querySelector(".seller-name").insertAdjacentHTML(
        "beforeend",
        `<span class="seller-tag">انتخاب شده</span>`
      );

      toggleLabel.textContent = item.dataset.label;
      close();
    };

    item.addEventListener("click", select);
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select();
      }
    });
  });
}

// ===== زوم دایره‌ای روی عکس محصول (فقط دسکتاپ) =====
const ZOOM_FACTOR = 1.75;
const LENS_SIZE = 170;
const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");

// ناحیه‌ای از عکس که واقعاً دیده می‌شود (با توجه به object-fit: contain)
function displayedImageRect(img) {
  const rect = img.getBoundingClientRect();
  const style = getComputedStyle(img);
  const pl = parseFloat(style.paddingLeft) || 0;
  const pr = parseFloat(style.paddingRight) || 0;
  const pt = parseFloat(style.paddingTop) || 0;
  const pb = parseFloat(style.paddingBottom) || 0;

  const boxW = rect.width - pl - pr;
  const boxH = rect.height - pt - pb;
  const naturalW = img.naturalWidth;
  const naturalH = img.naturalHeight;
  if (!naturalW || !naturalH) return null;

  const scale = Math.min(boxW / naturalW, boxH / naturalH);
  const width = naturalW * scale;
  const height = naturalH * scale;

  return {
    left: rect.left + pl + (boxW - width) / 2,
    top: rect.top + pt + (boxH - height) / 2,
    width,
    height,
  };
}

function bindZoom() {
  const gallery = document.querySelector(".product-gallery");
  const frame = gallery?.querySelector(".product-image");
  const img = frame?.querySelector("img");
  if (!gallery || !frame || !img || !fineHover.matches) return;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "zoom-toggle";
  toggle.setAttribute("aria-pressed", "false");
  toggle.setAttribute("aria-label", "زوم روی تصویر");
  toggle.title = "زوم روی تصویر";
  toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg>`;
  gallery.appendChild(toggle);

  const lens = document.createElement("div");
  lens.className = "zoom-lens";
  frame.appendChild(lens);

  let enabled = false;

  const setEnabled = (value) => {
    enabled = value;
    gallery.classList.toggle("zoom-on", value);
    toggle.setAttribute("aria-pressed", String(value));

    if (value) {
      lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
    } else {
      lens.classList.remove("is-visible");
    }
  };

  toggle.addEventListener("click", () => setEnabled(!enabled));

  frame.addEventListener("mousemove", (event) => {
    if (!enabled) return;

    const rect = displayedImageRect(img);
    if (!rect) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;

    lens.classList.toggle("is-visible", inside);
    if (!inside) return;

    const frameRect = frame.getBoundingClientRect();
    lens.style.left = `${event.clientX - frameRect.left - LENS_SIZE / 2}px`;
    lens.style.top = `${event.clientY - frameRect.top - LENS_SIZE / 2}px`;
    lens.style.backgroundSize = `${rect.width * ZOOM_FACTOR}px ${rect.height * ZOOM_FACTOR}px`;
    lens.style.backgroundPosition = `${LENS_SIZE / 2 - x * ZOOM_FACTOR}px ${LENS_SIZE / 2 - y * ZOOM_FACTOR}px`;
  });

  frame.addEventListener("mouseleave", () => {
    lens.classList.remove("is-visible");
  });
}

function bindPurchase(product) {
  const max = Math.max(product.stock, 0);
  let qty = 1;

  const valueEl = document.querySelector(".qty-value");
  const minusBtn = document.querySelector('[data-action="minus"]');
  const plusBtn = document.querySelector('[data-action="plus"]');
  const addBtn = document.querySelector(".add-to-cart");

  const refresh = () => {
    valueEl.textContent = formatNumber(qty);
    minusBtn.disabled = qty <= 1;
    plusBtn.disabled = qty >= max;
  };

  minusBtn.addEventListener("click", () => {
    qty -= 1;
    refresh();
  });

  plusBtn.addEventListener("click", () => {
    qty += 1;
    refresh();
  });

  addBtn.addEventListener("click", () => {
    addToCart(product.id, qty, max);
    addBtn.textContent = "به سبد اضافه شد";
    addBtn.classList.add("is-added");
    setTimeout(() => {
      addBtn.textContent = "افزودن به سبد خرید";
      addBtn.classList.remove("is-added");
    }, 1500);
  });

  refresh();
}

// نمودار ارزش خرید: امتیاز = تعداد مشخصات فنی ÷ قیمت، نسبت به بهترین امتیاز در این گروه
function specCount(product) {
  return Object.values(product.specifications).filter((value) => value !== "-" && value !== "").length;
}

function valueChartMarkup(product, products) {
  // ۵ محصول هم‌دسته با نزدیک‌ترین قیمت
  const peers = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, 5);

  const group = [product, ...peers];
  const raw = group.map((item) => (specCount(item) / item.price) * 1e6);
  const max = Math.max(...raw);

  const rows = group
    .map((item, index) => {
      const percent = Math.round((raw[index] / max) * 100);
      return `
        <div class="value-row ${index === 0 ? "is-current" : ""}">
          <span class="value-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
          <div class="value-track"><span class="value-bar" style="width: ${percent}%"></span></div>
          <span class="value-score">${formatNumber(percent)}٪</span>
        </div>
      `;
    })
    .join("");

  return `
    <section class="value-section">
      <h3 class="info-heading">ارزش خرید در مقایسه با مشابه‌ها</h3>
      <div class="value-chart">${rows}</div>
      <p class="value-note">امتیاز بر اساس تعداد مشخصات فنی به ازای قیمت محاسبه شده است.</p>
    </section>
  `;
}

function bindReviewsMore() {
  const button = document.querySelector(".reviews-more-btn");
  const more = document.querySelector(".reviews-more");
  if (!button || !more) return;

  button.addEventListener("click", () => {
    more.hidden = false;
    button.parentElement.remove();
  });
}
export async function renderProduct({ id }) {
  setView(skeletonProduct());

  try {
    const [{ products, labels }, reviews] = await Promise.all([
      loadCatalog(),
      loadReviews(),
    ]);

    const product = products.find((item) => String(item.id) === String(id));
    if (!product) {
      renderNotFound();
      return;
    }

    const categoryLabel = labels[product.category] ?? "";
    const inStock = product.stock > 0;
    const hasDiscount = product.discount_percent > 0;
    const oldPrice = hasDiscount
      ? roundPrice(product.price / (1 - product.discount_percent / 100))
      : null;
    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    const similar = products
      .filter((item) => item.category === product.category && item.id !== product.id)
      .slice(0, 4);

    setView(`
      <nav class="breadcrumb">
        <a href="#/">خانه</a><span>/</span>
        <a href="#/category/${escapeHtml(product.category)}">${escapeHtml(categoryLabel)}</a><span>/</span>
        <span>${escapeHtml(product.name)}</span>
      </nav>

      <section class="product-detail">
        <div class="product-gallery">
          ${productImage({ src: product.image, alt: product.name, label: categoryLabel })}
          <button type="button" class="detail-favorite ${isFavorite(product.id) ? "is-selected" : ""}"
                  data-favorite-id="${product.id}" aria-pressed="${isFavorite(product.id)}"
                  aria-label="افزودن به علاقه‌مندی‌ها" title="علاقه‌مندی">
            ${heartIcon(isFavorite(product.id))}
          </button>
        </div>

        <div class="product-info">
          <button type="button" class="detail-favorite ${isFavorite(product.id) ? "is-selected" : ""}"
                  data-favorite-id="${product.id}" aria-pressed="${isFavorite(product.id)}"
                  aria-label="افزودن به علاقه‌مندی‌ها" title="علاقه‌مندی">
            ${heartIcon(isFavorite(product.id))}
          </button>
          <p class="product-brand">${escapeHtml(product.brand)}</p>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="product-desc">${escapeHtml(product.description)}</p>

          <div class="price-row">
            <span class="price-now">${formatPrice(product.price)}</span>
            ${oldPrice ? `<span class="price-old">${formatPrice(oldPrice)}</span>` : ""}
          </div>

          <div class="stock-row">
            ${inStock ? badge("موجود", "success") : badge("ناموجود", "danger")}
          </div>

          <div class="buy-row">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-action="minus" aria-label="کم کردن تعداد">−</button>
              <span class="qty-value">۱</span>
              <button type="button" class="qty-btn" data-action="plus" aria-label="افزایش تعداد">+</button>
            </div>
            <button type="button" class="btn btn-primary btn-md add-to-cart" ${inStock ? "" : "disabled"}>
              ${inStock ? "افزودن به سبد خرید" : "ناموجود"}
            </button>
          </div>

          ${sellersMarkup(inStock)}
          ${primeMarkup()}
        </div>
      </section>

      ${specsMarkup(product.specifications)}
      ${valueChartMarkup(product, products)}

      ${similar.length ? `
        <section class="page-section similar-section">
          <div class="similar-box">
            ${sectionTitle("محصولات مشابه")}
            <div class="product-grid">
              ${similar.map((item) => productCard(item, categoryLabel)).join("")}
            </div>
          </div>
        </section>
      ` : ""}

      <section class="page-section">
        <div class="reviews-box">
          <header class="reviews-head">
            <div>
              <h2>نظرات کاربران</h2>
              <p>${formatNumber(reviews.length)} نظر</p>
            </div>
            <div class="reviews-score">
              <strong>${formatNumber(Number(average.toFixed(1)))}</strong>
              <div class="review-stars">${starsMarkup(Math.round(average))}</div>
            </div>
          </header>
          <div class="reviews-grid">
            ${reviews.slice(0, 1).map(reviewCard).join("")}
            <div class="reviews-more" hidden>
              ${reviews.slice(1).map(reviewCard).join("")}
            </div>
          </div>
          ${reviews.length > 1 ? `
            <div class="reviews-actions">
              <button type="button" class="reviews-more-btn">بیشتر</button>
            </div>
          ` : ""}
        </div>
      </section>
    `);

    bindSellers(inStock);
    bindPurchase(product);
    bindZoom();
    bindReviewsMore();
  } catch (error) {
    setView(errorBox(error.message));
  }
}