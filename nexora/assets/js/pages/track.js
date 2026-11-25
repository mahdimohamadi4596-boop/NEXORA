// صفحه پیگیری سفارش: مسیر زنده، جستجو با کد، و کارت سفارش‌های این دستگاه
import { setView } from "../core/router.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import { STATUSES, findOrder, getOrders, orderStatus } from "../core/orders.js";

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
  const { shipping } = order;

  return `
    <article class="track-card">
      <header>
        <span>کد پیگیری</span>
        <strong>${escapeHtml(order.code)}</strong>
      </header>
      ${timeline(orderStatus(order))}
      <div class="track-meta">
        <span>${PAYMENT_LABELS[order.payment]}</span>
        <span>گیرنده: ${escapeHtml(order.buyer.fullName)} — ${escapeHtml(order.buyer.phone)}</span>
        <span>نشانی: ${escapeHtml(shipping.province)}، ${escapeHtml(shipping.city)}، ${escapeHtml(shipping.address)} (کد پستی ${escapeHtml(shipping.postal)})</span>
        <span>جمع کل: ${formatPrice(order.total)} (شامل ارسال ${formatPrice(order.shippingCost)})</span>
      </div>
    </article>
  `;
}

function startLive() {
  clearInterval(timer);
  timer = setInterval(() => {
    const result = document.querySelector(".track-result");
    const order = activeCode ? findOrder(activeCode) : null;

    if (!result?.isConnected || !order) {
      clearInterval(timer);
      return;
    }
    result.innerHTML = detail(order);
  }, REFRESH_MS);
}

function show(code) {
  const msg = document.querySelector(".track-msg");
  const result = document.querySelector(".track-result");
  const order = findOrder(code);

  if (!order) {
    activeCode = null;
    clearInterval(timer);
    msg.textContent = "سفارشی با این کد پیدا نشد.";
    msg.hidden = false;
    result.innerHTML = "";
    return;
  }

  activeCode = order.code;
  msg.hidden = true;
  result.innerHTML = detail(order);
  startLive();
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

function orderCard(order) {
  const index = orderStatus(order);
  const delivered = index === STATUSES.length - 1;

  return `
    <article class="order-card">
      <div class="order-media">${bentoMarkup(order.items)}</div>
      <div class="order-info">
        <div class="order-code-row">
          <span class="order-code">${escapeHtml(order.code)}</span>
          <button type="button" class="order-copy" data-copy="${escapeHtml(order.code)}">
            ${COPY_ICON}<span>کپی</span>
          </button>
        </div>
        <div class="order-total">
          <span>جمع کل</span>
          <strong>${formatPrice(order.total)}</strong>
        </div>
        <span class="order-status ${delivered ? "is-delivered" : ""}">${STATUSES[index]}</span>
        <button type="button" class="order-detail" data-detail="${escapeHtml(order.code)}">مشاهده جزئیات</button>
      </div>
    </article>
  `;
}

function ordersSection(orders) {
  if (!orders.length) return "";

  const first = orders.slice(0, VISIBLE_ORDERS);
  const rest = orders.slice(VISIBLE_ORDERS);

  return `
    <h2 class="track-subtitle">سفارش‌های این دستگاه</h2>
    <div class="order-list">${first.map(orderCard).join("")}</div>
    ${rest.length ? `
      <div class="order-list order-more" hidden>${rest.map(orderCard).join("")}</div>
      <div class="order-actions">
        <button type="button" class="order-all">همه سفارش‌ها (${formatNumber(orders.length)})</button>
      </div>
    ` : ""}
  `;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  }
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