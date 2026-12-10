// صفحه پیگیری سفارش: مسیر زنده، جستجو با کد، کارت سفارش‌ها و لغو از بک‌اند
import { setView } from "../core/router.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import { STATUSES, findOrder, getOrders, cancelOrder } from "../core/orders.js";

const REFRESH_MS = 15000;
const VISIBLE_ORDERS = 4;
const MAX_BENTO = 4;
const COPY_RESET_MS = 1500;

const PAYMENT_LABELS = {
  online: "پرداخت اینترنتی",
  door: "پرداخت درب منزل",
  installment: "پرداخت اقساطی",
};

const TRUCK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>`;

const COPY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>`;

let timer = null;
let activeCode = null;

// ---------- مسیر سفارش ----------
function timeline(current) {
  const percent = (current / (STATUSES.length - 1)) * 100;

  const steps = STATUSES.map((label, index) => {
    const state = index < current ? "is-done" : index === current ? "is-current" : "";
    return `
      <li class="${state}">
        <span class="dot-wrap"><span class="step-dot">${index === current ? TRUCK_ICON : ""}</span></span>
        <span class="step-label">${label}</span>
      </li>
    `;
  }).join("");

  return `
    <div class="track-timeline">
      <div class="track-line" aria-hidden="true">
        <span class="track-fill" style="width: ${percent}%"></span>
        <span class="track-glow"></span>
      </div>
      <ol class="track-steps">${steps}</ol>
    </div>
  `;
}

function detail(order) {
  const cancelBtn = order.cancelled
    ? `<span class="track-cancelled">این سفارش لغو شده است</span>`
    : `<button type="button" class="track-cancel" data-cancel="${escapeHtml(order.code)}">لغو سفارش</button>`;

  return `
    <article class="track-card">
      <header>
        <span>کد پیگیری</span>
        <strong>${escapeHtml(order.code)}</strong>
      </header>
      ${timeline(order.status_index)}
      <div class="track-meta">
        <span>${PAYMENT_LABELS[order.payment]}</span>
        <span>گیرنده: ${escapeHtml(order.buyer_name)} — ${escapeHtml(order.buyer_phone)}</span>
        <span>نشانی: ${escapeHtml(order.province)}، ${escapeHtml(order.city)}، ${escapeHtml(order.address)} (کد پستی ${escapeHtml(order.postal)})</span>
        <span>جمع کل: ${formatPrice(order.total)} (شامل ارسال ${formatPrice(order.shipping_cost)})</span>
      </div>
      <div class="track-actions">${cancelBtn}</div>
    </article>
  `;
}

function startLive() {
  clearInterval(timer);
  timer = setInterval(async () => {
    const result = document.querySelector(".track-result");
    if (!result?.isConnected || !activeCode) {
      clearInterval(timer);
      return;
    }
    try {
      const order = await findOrder(activeCode);
      result.innerHTML = detail(order);
    } catch {
      // اگر خطا بود، سفارش قبلی روی صفحه می‌ماند
    }
  }, REFRESH_MS);
}

async function show(code) {
  const msg = document.querySelector(".track-msg");
  const result = document.querySelector(".track-result");

  try {
    const order = await findOrder(code);
    activeCode = order.code;
    msg.hidden = true;
    result.innerHTML = detail(order);
    startLive();
  } catch (error) {
    activeCode = null;
    clearInterval(timer);
    msg.textContent = error.status === 404 ? "سفارشی با این کد پیدا نشد." : error.message;
    msg.hidden = false;
    result.innerHTML = "";
  }
}

// ---------- کارت سفارش‌ها با شبکه‌ی بنتو ----------
function cell(item, more) {
  const label = `<span class="bento-label">${escapeHtml(item.label ?? "")}</span>`;
  const image = item.image
    ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" onerror="this.remove()">`
    : "";

  return `
    <div class="bento-cell">
      ${label}
      ${image}
      ${item.qty > 1 ? `<span class="bento-qty">${formatNumber(item.qty)}</span>` : ""}
      ${more > 0 ? `<span class="bento-more">+${formatNumber(more)}</span>` : ""}
    </div>
  `;
}

export function bentoMarkup(items = []) {
  const shown = items.slice(0, MAX_BENTO);
  if (!shown.length) return "";

  const more = items.length - shown.length;
  const cells = shown
    .map((item, index) => cell(item, index === shown.length - 1 ? more : 0))
    .join("");

  return `<div class="bento bento-${shown.length}">${cells}</div>`;
}

// ---------- صفحه ----------
// کادر پیگیری: قابل استفاده در صفحه «پیگیری سفارش» و داخل حساب کاربری
export function trackWidgetMarkup() {
  return `
    <div class="track-search">
      <p class="track-rule">کد پیگیری سفارش خود را وارد کنید. زمان پردازش هر مرحله حداکثر ۱۰ دقیقه است.</p>
      <form class="track-form">
        <input name="code" placeholder="کد پیگیری، مثلاً NX-48273516" autocomplete="off">
        <button type="submit" class="btn btn-primary btn-md">پیگیری</button>
      </form>
      <p class="track-msg" hidden></p>
      <div class="track-result"></div>
    </div>
  `;
}

export function bindTrackWidget() {
  clearInterval(timer);
  activeCode = null;

  const form = document.querySelector(".track-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    show(event.currentTarget.elements.code.value);
  });

  // لغو سفارش: بعد از لغو، وضعیت روی صفحه به‌روز می‌شود
  document.querySelector(".track-result").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-cancel]");
    if (!button) return;
    button.disabled = true;
    try {
      const order = await cancelOrder(button.dataset.cancel);
      document.querySelector(".track-result").innerHTML = detail(order);
    } catch (error) {
      button.disabled = false;
      window.alert(error.message);
    }
  });

  // اگر از صفحه «سفارش‌های من» آمده باشد، کد خودکار وارد و سفارش نمایش داده می‌شود
  const pending = localStorage.getItem("nexora-track-pending");
  if (pending) {
    localStorage.removeItem("nexora-track-pending");
    form.elements.code.value = pending;
    show(pending);
  }
}

export function renderTrack() {
  setView(`
    <section class="track-page">
      <h1>پیگیری سفارش</h1>
      ${trackWidgetMarkup()}
    </section>
  `);
  bindTrackWidget();
}