// صفحه تسویه‌حساب: اطلاعات خریدار، ارسال، پرداخت، کد تخفیف و ثبت سفارش نمایشی
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import { getCart, updateCartBadge, getPromo, syncCart, PROMO_PERCENT } from "../core/cart.js";
import { createOrder } from "../core/orders.js";
import { isLoggedIn } from "../core/user.js";
import { errorBox, skeletonCheckout } from "../components/ui.js";

const SHIPPING_COST = 45000;
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const PHONE_PATTERN = /^09\d{9}$/;
const POSTAL_PATTERN = /^\d{10}$/;
const PAYMENT_LABELS = {
  online: "پرداخت اینترنتی",
  door: "پرداخت درب منزل",
  installment: "پرداخت اقساطی",
};

let catalog = null;
let lines = [];
let draft = {};

function toLatin(text) {
  return String(text).replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d));
}

function buildLines() {
  return getCart()
    .map((item) => {
      const product = catalog.products.find((p) => p.id === item.id);
      if (!product || product.stock <= 0) return null;
      return {
        id: product.id,
        name: product.name,
        price: product.price,
        qty: Math.min(item.qty, product.stock),
        image: product.image,
        label: catalog.labels[product.category] ?? "",
      };
    })
    .filter(Boolean);
}

function totals() {
  const promo = getPromo();
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const discount = promo.applied ? Math.round((subtotal * PROMO_PERCENT) / 100) : 0;
  const shipping = lines.length ? SHIPPING_COST : 0;

  return {
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
    promoCode: promo.applied ? promo.code : "",
  };
}

function validate(data) {
  if (!data.fullName?.trim()) {
    return { field: "fullName", message: "نام و نام خانوادگی را وارد کنید." };
  }
  if (!PHONE_PATTERN.test(data.phone ?? "")) {
    return { field: "phone", message: "شماره موبایل معتبر نیست. مثال: 09123456789" };
  }
  if (!data.province?.trim()) {
    return { field: "province", message: "استان را وارد کنید." };
  }
  if (!data.city?.trim()) {
    return { field: "city", message: "شهر را وارد کنید." };
  }
  if (!data.address?.trim()) {
    return { field: "address", message: "آدرس دقیق را وارد کنید." };
  }
  if (!POSTAL_PATTERN.test(data.postal ?? "")) {
    return { field: "postal", message: "کد پستی باید ۱۰ رقم باشد." };
  }
  return null;
}

function field(name, label, options = {}) {
  const { type = "text", placeholder = "", wide = false, textarea = false, inputmode = "" } = options;
  const value = escapeHtml(draft[name] ?? "");
  const control = textarea
    ? `<textarea name="${name}" rows="3">${value}</textarea>`
    : `<input name="${name}" type="${type}" placeholder="${escapeHtml(placeholder)}" value="${value}"
              ${inputmode ? `inputmode="${inputmode}"` : ""} autocomplete="off">`;

  return `
    <label class="ck-field ${wide ? "is-wide" : ""}" data-field="${name}">
      <span>${label}</span>
      ${control}
    </label>
  `;
}

function paymentOption(key, label, hint) {
  const checked = (draft.payment ?? "online") === key ? "checked" : "";
  return `
    <label class="pay-option">
      <input type="radio" name="payment" value="${key}" ${checked}>
      <span class="pay-box"><strong>${label}</strong><small>${hint}</small></span>
    </label>
  `;
}

function draw() {
  lines = buildLines();

  if (!lines.length) {
    setView(`
      <section class="cart-empty">
        <h1>سبد خرید شما خالی است</h1>
        <p>برای ثبت سفارش، ابتدا محصولی به سبد اضافه کنید.</p>
        <a href="#/products" class="btn btn-primary btn-md">بازگشت به فروشگاه</a>
      </section>
    `);
    return;
  }

  const { subtotal, discount, shipping, total, promoCode } = totals();

  setView(`
    <div class="checkout-root">
      <h1>تسویه‌حساب</h1>
      <div class="checkout-layout">
        <form class="checkout-form" novalidate>
          <div class="ck-error" hidden></div>

          <section class="ck-card">
            <h2>اطلاعات خریدار</h2>
            <div class="ck-grid">
              ${field("fullName", "نام و نام خانوادگی")}
              ${field("phone", "شماره موبایل", { type: "tel", placeholder: "09123456789", inputmode: "numeric" })}
            </div>
          </section>

          <section class="ck-card">
            <h2>اطلاعات ارسال</h2>
            <div class="ck-grid">
              ${field("province", "استان")}
              ${field("city", "شهر")}
              ${field("address", "آدرس دقیق", { wide: true, textarea: true })}
              ${field("postal", "کد پستی (۱۰ رقم)", { inputmode: "numeric" })}
              ${field("note", "توضیحات تحویل (اختیاری)", { wide: true, textarea: true })}
            </div>
          </section>

          <section class="ck-card">
            <h2>روش پرداخت</h2>
            <div class="pay-options">
              ${paymentOption("online", "پرداخت اینترنتی", "پرداخت نمایشی آنلاین")}
              ${paymentOption("door", "پرداخت درب منزل", "پرداخت هنگام تحویل")}
              ${paymentOption("installment", "پرداخت اقساطی", "نیازمند اکانت Prime")}
            </div>
            <p class="ck-notice" hidden>برای پرداخت اقساطی ابتدا باید اکانت NEXORA Prime خریداری کنید.</p>
          </section>

          <button type="submit" class="btn btn-primary btn-md ck-submit">ثبت سفارش</button>
        </form>

        <div class="ck-side">
          <section class="ck-gallery" aria-label="تصاویر محصولات سفارش">
            <h2>محصولات سفارش</h2>
            <div class="ck-thumbs">
              ${lines
                .map(
                  (line) => `
                    <div class="ck-thumb-item">
                      <div class="ck-thumb">
                        ${line.image
                          ? `<img src="${escapeHtml(line.image)}" alt="${escapeHtml(line.name)}" onerror="this.remove()">`
                          : `<span>${escapeHtml(line.label)}</span>`}
                      </div>
                      <span class="ck-thumb-qty">${formatNumber(line.qty)}</span>
                    </div>
                  `
                )
                .join("")}
            </div>
          </section>

          <aside class="ck-summary">
            <h2>خلاصه سفارش</h2>
            <ul class="ck-items">
              ${lines
                .map(
                  (line) => `
                    <li>
                      <span>${escapeHtml(line.name)} × ${formatNumber(line.qty)}</span>
                      <strong>${formatPrice(line.price * line.qty)}</strong>
                    </li>
                  `
                )
                .join("")}
            </ul>
            <div class="ck-rows">
              <div><span>جمع کالاها</span><strong>${formatPrice(subtotal)}</strong></div>
              ${discount ? `<div class="is-discount"><span>تخفیف ${formatNumber(PROMO_PERCENT)}٪ (${escapeHtml(promoCode)})</span><strong>−${formatPrice(discount)}</strong></div>` : ""}
              <div><span>هزینه ارسال (یک‌بار)</span><strong>${formatPrice(shipping)}</strong></div>
            </div>
            <div class="ck-total"><span>مبلغ نهایی</span><strong>${formatPrice(total)}</strong></div>
          </aside>
        </div>
      </div>
    </div>
  `);

  bind();
}

function bind() {
  const form = document.querySelector(".checkout-form");
  const notice = document.querySelector(".ck-notice");
  const submit = document.querySelector(".ck-submit");

  const syncPayment = () => {
    const installment = form.elements.payment.value === "installment";
    notice.hidden = !installment;
    submit.disabled = installment;
  };

  form.addEventListener("change", syncPayment);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitForm(form);
  });
  syncPayment();
}

function showError(form, error) {
  form.querySelectorAll(".ck-field").forEach((el) => el.classList.remove("is-invalid"));
  const box = form.querySelector(".ck-error");

  if (!error) {
    box.hidden = true;
    return;
  }

  if (error.field) {
    form.querySelector(`[data-field="${error.field}"]`)?.classList.add("is-invalid");
  }
  box.textContent = error.message;
  box.hidden = false;
}

async function submitForm(form) {
  const values = Object.fromEntries(new FormData(form).entries());
  draft = {
    ...values,
    phone: toLatin(values.phone ?? "").trim(),
    postal: toLatin(values.postal ?? "").trim(),
  };

  const error = validate(draft);
  showError(form, error);
  if (error) return;

  if (!isLoggedIn()) {
    window.location.hash = "/auth";
    return;
  }

  const button = form.querySelector(".ck-submit");
  button.disabled = true;
  button.textContent = "در حال ثبت...";

  try {
    const order = await createOrder({
      full_name: draft.fullName.trim(),
      phone: draft.phone,
      province: draft.province.trim(),
      city: draft.city.trim(),
      address: draft.address.trim(),
      postal: draft.postal,
      note: (draft.note ?? "").trim(),
      payment: draft.payment,
    });
    showSuccess(order);
  } catch (error) {
    // پرداخت ناموفق (۴۰۲) یا اقساطی (۴۰۰) با پیام سرور نمایش داده می‌شود
    if (error.status === 402) {
      showFailure();
    } else {
      showError(form, { field: null, message: error.message });
      button.disabled = false;
      button.textContent = "ثبت سفارش";
    }
  }
}

function showFailure() {
  setView(`
    <section class="ck-result">
      <h1>پرداخت ناموفق بود</h1>
      <p>پرداخت انجام نشد و سفارشی ثبت نشده است. می‌توانید دوباره تلاش کنید یا روش پرداخت دیگری انتخاب کنید.</p>
      <button type="button" class="btn btn-primary btn-md ck-retry">بازگشت به فرم</button>
    </section>
  `);
  document.querySelector(".ck-retry").addEventListener("click", draw);
}

function placeOrder() {
  const t = totals();

  const order = createOrder({
    buyer: { fullName: draft.fullName.trim(), phone: draft.phone },
    shipping: {
      province: draft.province.trim(),
      city: draft.city.trim(),
      address: draft.address.trim(),
      postal: draft.postal,
      note: (draft.note ?? "").trim(),
    },
    payment: draft.payment,
    items: lines,
    subtotal: t.subtotal,
    discount: t.discount,
    promoCode: t.promoCode,
    shippingCost: t.shipping,
    total: t.total,
  });

  localStorage.removeItem(CART_KEY);
  clearPromo();
  updateCartBadge();
  draft = {};
  showSuccess(order);
}

function showSuccess(order) {
  // سبد روی سرور خالی شده؛ کش را به‌روز می‌کنیم و بعد شمارنده را تنظیم می‌کنیم
  syncCart().catch(() => {}).finally(updateCartBadge);
  setView(`
    <section class="ck-result">
      <h1>سفارش شما ثبت شد</h1>
      <p>${PAYMENT_LABELS[order.payment]} برای این سفارش ثبت شد.</p>
      <span class="ck-code">${escapeHtml(order.code)}</span>
      <p>کد پیگیری را نگه دارید تا وضعیت سفارش را ببینید.</p>
      <div class="ck-actions">
        <a href="#/track" class="btn btn-primary btn-md">پیگیری سفارش</a>
        <a href="#/products" class="btn btn-outline btn-md">ادامه خرید</a>
      </div>
    </section>
  `);
}

export async function renderCheckout() {
  setView(skeletonCheckout());

  try {
    catalog = await loadCatalog();
    draw();
  } catch (error) {
    setView(errorBox(error.message));
  }
}