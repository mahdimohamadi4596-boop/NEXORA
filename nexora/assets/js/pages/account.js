// صفحه حساب کاربری: اطلاعات، آدرس‌ها، دسترس‌پذیری و علاقه‌مندی‌ها از بک‌اند؛ سفارش‌ها هنوز محلی هستند
import { loadCatalog } from "../core/data.js";
import { navigate, setView } from "../core/router.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";
import { getOrders, STATUSES } from "../core/orders.js";
import {
  ACCESSIBILITY_OPTIONS,
  addAddress,
  getAccessibility,
  getAddresses,
  getProfile,
  isLoggedIn,
  loadFavoriteItems,
  logout,
  removeAddress,
  saveAccessibility,
  saveProfile,
  syncFavoriteButtons,
} from "../core/user.js";
import { productCard } from "../components/product-card.js";
import { errorBox, sectionTitle } from "../components/ui.js";
import { bentoMarkup, trackWidgetMarkup, bindTrackWidget } from "./track.js";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const PHONE_PATTERN = /^09\d{9}$/;
const POSTAL_PATTERN = /^\d{10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const svg = (body) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const CHEVRON_LEFT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>`;

const SECTIONS = [
  { key: "profile", label: "اطلاعات شخصی", icon: svg(`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`) },
  { key: "edit", label: "ویرایش پروفایل", icon: svg(`<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>`) },
  { key: "addresses", label: "آدرس‌های من", icon: svg(`<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>`) },
  { key: "orders", label: "سفارش‌های من", icon: svg(`<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>`) },
  { key: "track", label: "پیگیری سفارش", icon: svg(`<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>`) },
  { key: "favorites", label: "علاقه‌مندی‌ها", icon: svg(`<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>`) },
  { key: "logout", label: "خروج از حساب", icon: svg(`<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>`) },
  { key: "about", label: "درباره ما", icon: svg(`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`) },
];

// سه آیکون صفحه اصلی گوشی: میانبر به فیلتر سفارش‌ها
const HUB_TILES = [
  { title: "سفارش‌های جاری", short: "جاری", src: "assets/images/account/current.webp", href: "#/account/orders/current" },
  { title: "تحویل داده شده", short: "تحویل داده شده", src: "assets/images/account/delivered.webp", href: "#/account/orders/delivered" },
  { title: "لغو شده", short: "لغو شده", src: "assets/images/account/cancelled.webp", href: "#/account/orders/cancelled" },
];

const ORDER_FILTERS = {
  current: { title: "سفارش‌های جاری", test: (o) => !o.cancelled && o.status_index < STATUSES.length - 1 },
  delivered: { title: "تحویل داده شده", test: (o) => !o.cancelled && o.status_index === STATUSES.length - 1 },
  cancelled: { title: "لغو شده", test: (o) => Boolean(o.cancelled) },
};

let catalog = null;

const val = (text) => escapeHtml(text || "—");

const isMobile = () => window.matchMedia("(max-width: 768px)").matches;

function toLatin(text) {
  return String(text).replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d));
}

function fmtDate(ts) {
  return new Date(ts).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
}

function field(name, label, value = "", type = "text") {
  return `
    <label class="acc-field">
      <span>${label}</span>
      <input name="${name}" type="${type}" value="${escapeHtml(value)}" autocomplete="off">
    </label>
  `;
}

function showMsg(form, text, ok) {
  const msg = form.querySelector(".acc-msg");
  msg.textContent = text;
  msg.className = `acc-msg ${ok ? "is-ok" : "is-error"}`;
  msg.hidden = false;
}

// ---------- بدنه هر بخش ----------
function profileBody(profile, addresses, access) {
  const name = [profile.first_name, profile.last_name].filter(Boolean).join(" ");

  const addressRows = addresses.length
    ? addresses
        .map(
          (a, i) => `
            <tr>
              <td>${formatNumber(i + 1)}</td>
              <td>${val(a.province)}</td>
              <td>${val(a.city)}</td>
              <td class="addr-cell">${val(a.address)}</td>
              <td class="ltr">${val(a.postal)}</td>
            </tr>
          `
        )
        .join("")
    : `<tr><td colspan="5" class="tbl-empty">هنوز آدرسی ثبت نشده است.</td></tr>`;

  const toggles = ACCESSIBILITY_OPTIONS.map(
    (option) => `
      <label class="acc-toggle">
        <span class="acc-toggle-label">${option.label}</span>
        <input type="checkbox" name="${option.key}" ${access[option.key] ? "checked" : ""}>
        <span class="acc-switch"><span></span></span>
      </label>
    `
  ).join("");

  return `
    ${sectionTitle("اطلاعات شخصی")}

    <div class="acc-card">
      <table class="acc-table">
        <tbody>
          <tr><th>نام و نام خانوادگی</th><td>${val(name)}</td></tr>
          <tr><th>شماره موبایل</th><td class="ltr">${val(profile.phone)}</td></tr>
          <tr><th>ایمیل</th><td class="ltr">${val(profile.email)}</td></tr>
        </tbody>
      </table>
    </div>

    <h3 class="acc-sub">آدرس‌های من</h3>
    <div class="acc-card">
      <table class="acc-table acc-table-wide">
        <thead>
          <tr><th>#</th><th>استان</th><th>شهر</th><th>آدرس</th><th>کد پستی</th></tr>
        </thead>
        <tbody>${addressRows}</tbody>
      </table>
    </div>

    <h3 class="acc-sub">دسترسی پذیری</h3>
    <form class="acc-card access-card" novalidate>
      <p class="access-desc">با فعال کردن گزینهٔ متناسب با شرایطتان می‌توانیم تجربه بهتری از تحویل کالا برایتان ایجاد کنیم.</p>
      <div class="access-grid">${toggles}</div>
      <div class="access-foot">
        <p class="acc-msg" hidden></p>
        <button type="submit" class="btn btn-primary btn-md">تایید</button>
      </div>
    </form>
  `;
}

function editBody(profile) {
  return `
    ${sectionTitle("ویرایش پروفایل")}
    <form class="acc-card acc-form" novalidate>
      <div class="acc-grid">
        ${field("first_name", "نام", profile.first_name)}
        ${field("last_name", "نام خانوادگی", profile.last_name)}
        ${field("phone", "شماره موبایل", profile.phone, "tel")}
        ${field("email", "ایمیل (اختیاری)", profile.email ?? "", "email")}
      </div>
      <p class="acc-msg" hidden></p>
      <button type="submit" class="btn btn-primary btn-md">ذخیره تغییرات</button>
    </form>
  `;
}

function addressesBody(list) {
  return `
    ${sectionTitle("آدرس‌های من")}
    ${list.length
      ? `<div class="acc-addr-list">
          ${list
            .map(
              (a) => `
                <article class="acc-card addr-card">
                  <div>
                    <strong>${escapeHtml(a.province)}، ${escapeHtml(a.city)}</strong>
                    <p>${escapeHtml(a.address)}</p>
                    <small>کد پستی ${escapeHtml(a.postal)}</small>
                  </div>
                  <button type="button" class="acc-link-danger" data-remove-address="${a.id}">حذف</button>
                </article>
              `
            )
            .join("")}
        </div>`
      : `<div class="acc-card acc-empty"><p>هنوز آدرسی ثبت نکرده‌اید.</p></div>`}
    <h3 class="acc-sub">افزودن آدرس جدید</h3>
    <form class="acc-card acc-form addr-form" novalidate>
      <div class="acc-grid">
        ${field("province", "استان")}
        ${field("city", "شهر")}
        <label class="acc-field is-wide">
          <span>آدرس دقیق</span>
          <textarea name="address" rows="2"></textarea>
        </label>
        ${field("postal", "کد پستی (۱۰ رقم)")}
      </div>
      <p class="acc-msg" hidden></p>
      <button type="submit" class="btn btn-primary btn-md">ثبت آدرس</button>
    </form>
  `;
}

// وضعیت نمایشی سفارش‌ها (هنوز محلی): لغو شده قرمز، تحویل داده شده سبز، بقیه زرد
function orderState(order) {
  if (order.cancelled) return { label: "لغو شده", cls: "is-cancelled" };
  const delivered = order.status_index === STATUSES.length - 1;
  return { label: order.status_label, cls: delivered ? "is-delivered" : "is-transit" };
}

function orderRow(order) {
  const items = order.items ?? [];
  const extra = items.length - 1;
  const state = orderState(order);

  return `
    <article class="acct-order">
      <div class="acct-media">${bentoMarkup(items)}</div>
      <div class="acct-main">
        <span class="acct-code">${val(order.code)}</span>
        <p class="acct-name">${val(items[0]?.name)}</p>
        ${extra > 0 ? `<small class="acct-more">و ${formatNumber(extra)} محصول دیگر</small>` : ""}
        <span class="acct-date">${fmtDate(order.created_at)}</span>
      </div>
      <div class="acct-side">
        <span class="acct-status ${state.cls}">${state.label}</span>
        <strong class="acct-price">${formatPrice(order.total)}</strong>
        <button type="button" class="acct-track" data-track-code="${escapeHtml(order.code)}">پیگیری سفارش</button>
      </div>
    </article>
  `;
}

function ordersBody(all, filter = null) {
  const orders = filter ? all.filter(ORDER_FILTERS[filter].test) : all;
  const title = filter ? ORDER_FILTERS[filter].title : "سفارش‌های من";

  let empty = `
    <div class="acc-card acc-empty">
      <p>هنوز سفارشی ثبت نشده است.</p>
      <a href="#/products" class="btn btn-primary btn-md">شروع خرید</a>
    </div>
  `;
  if (filter) {
    empty = `<div class="acc-card acc-empty"><p>سفارشی در این بخش نیست.</p></div>`;
  }

  return `
    ${sectionTitle(title, orders.length ? `${formatNumber(orders.length)} سفارش` : "")}
    ${orders.length ? `<div class="acct-orders">${orders.map(orderRow).join("")}</div>` : empty}
  `;
}

function trackBody() {
  return `
    ${sectionTitle("پیگیری سفارش", "کد پیگیری را وارد کنید تا مسیر سفارش نمایش داده شود")}
    ${trackWidgetMarkup()}
  `;
}

function favoritesBody() {
  return `
    ${sectionTitle("علاقه‌مندی‌ها", "با زدن قلب روی هر محصول، آن را به این فهرست اضافه یا حذف کنید")}
    <div class="acc-fav-grid product-grid"><p class="acc-empty-text">در حال بارگذاری...</p></div>
  `;
}

function aboutBody() {
  return `
    ${sectionTitle("درباره ما")}
    <div class="acc-card acc-about">
      <p class="acc-lead">NEXORA فروشگاه نمایشی لوازم جانبی کامپیوتر است؛ با هدف نمایش یک تجربه‌ی خرید کامل و حرفه‌ای.</p>
      <ul class="acc-about-list">
        <li>انتخاب از ۱۰۰ محصول در ۹ دسته</li>
        <li>مقایسه‌ی ارزش خرید و امتیاز کاربران</li>
        <li>گارانتی ۲۴ ماهه برای محصولات NEXORA</li>
        <li>ارسال یکسان ۴۵٬۰۰۰ تومانی برای هر سفارش</li>
      </ul>
      <div class="acc-contact">
        <span>وب‌سایت توسعه‌دهنده</span>
        <a href="https://mahdi-mohammadi.ir/" target="_blank" rel="noopener">mahdi-mohammadi.ir</a>
      </div>
    </div>
  `;
}

// ---------- صفحه اصلی گوشی: سه آیکون و فهرست ----------
function hubMarkup(profile) {
  const tiles = HUB_TILES.map(
    (tile) => `
      <a href="${tile.href}" class="hub-tile" aria-label="${tile.title}">
        <span class="hub-tile-img">
          <img src="${tile.src}" alt="" onerror="this.parentElement.classList.add('is-fallback'); this.remove()">
        </span>
        <span class="hub-tile-label">${tile.short}</span>
      </a>
    `
  ).join("");

  const items = SECTIONS.map(
    (s) => `
      <a href="#/account/${s.key}" class="hub-item ${s.key === "logout" ? "is-danger" : ""}">
        <span class="hub-item-main">
          <span class="hub-item-icon">${s.icon}</span>
          <span class="hub-item-label">${s.label}</span>
        </span>
        <span class="hub-chev">${CHEVRON_LEFT}</span>
      </a>
    `
  ).join("");

  return `
    <section class="acc-hub">
      <p class="hub-hello">${profile.first_name ? `سلام، ${escapeHtml(profile.first_name)}` : "حساب کاربری"}</p>
      <div class="hub-tiles">${tiles}</div>
      <nav class="hub-list">${items}</nav>
    </section>
  `;
}

// ---------- چیدمان دسکتاپ و داخلی گوشی ----------
function layout(active, body, profile) {
  const hello = profile.first_name ? `سلام، ${escapeHtml(profile.first_name)}` : "خوش آمدید";

  return `
    <div class="acc-page">
      <aside class="acc-nav">
        <p class="acc-hello">${hello}</p>
        <nav class="acc-menu">
          ${SECTIONS.map(
            (s) => `
              <a href="#/account/${s.key}"
                 class="acc-item ${s.key === active ? "is-active" : ""} ${s.key === "logout" ? "is-danger" : ""}">
                <span class="acc-icon">${s.icon}</span>
                <span>${s.label}</span>
              </a>
            `
          ).join("")}
        </nav>
      </aside>
      <section class="acc-body">
        <div class="acc-mobile-bar">
          <button type="button" class="acc-back">بازگشت</button>
        </div>
        ${body}
      </section>
    </div>
  `;
}

function goBack() {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    navigate("/account");
  }
}

function bindBack() {
  document.querySelector(".acc-back")?.addEventListener("click", goBack);
}

// ---------- رویدادها ----------
function bindEdit() {
  const form = document.querySelector(".acc-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const phone = toLatin(data.phone ?? "").trim();
    const email = (data.email ?? "").trim();

    if (!data.first_name?.trim() || !data.last_name?.trim()) {
      return showMsg(form, "نام و نام خانوادگی را وارد کنید.", false);
    }
    if (!PHONE_PATTERN.test(phone)) {
      return showMsg(form, "شماره موبایل معتبر نیست.", false);
    }
    if (email && !EMAIL_PATTERN.test(email)) {
      return showMsg(form, "ایمیل معتبر نیست.", false);
    }

    try {
      await saveProfile({
        first_name: data.first_name.trim(),
        last_name: data.last_name.trim(),
        phone,
        // ایمیل خالی باید null فرستاده شود
        email: email || null,
      });
      showMsg(form, "تغییرات ذخیره شد.", true);
    } catch (error) {
      showMsg(form, error.message, false);
    }
  });
}

function bindAddresses() {
  const form = document.querySelector(".addr-form");
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const province = (data.province ?? "").trim();
      const city = (data.city ?? "").trim();
      const address = (data.address ?? "").trim();
      const postal = toLatin(data.postal ?? "").trim();

      if (province.length < 2 || city.length < 2 || address.length < 5) {
        return showMsg(form, "استان، شهر و آدرس را کامل کنید.", false);
      }
      if (!POSTAL_PATTERN.test(postal)) {
        return showMsg(form, "کد پستی باید ۱۰ رقم باشد.", false);
      }

      try {
        await addAddress({ province, city, address, postal });
        await renderAccount({ section: "addresses" });
      } catch (error) {
        showMsg(form, error.message, false);
      }
    });
  }

  document.querySelector(".acc-body")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-remove-address]");
    if (!button) return;

    try {
      await removeAddress(Number(button.dataset.removeAddress));
      await renderAccount({ section: "addresses" });
    } catch (error) {
      window.alert(error.message);
    }
  });
}

function bindProfile() {
  const form = document.querySelector(".access-card");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const value = Object.fromEntries(
      ACCESSIBILITY_OPTIONS.map((option) => [option.key, form.elements[option.key].checked])
    );

    try {
      await saveAccessibility(value);
      showMsg(form, "تنظیمات دسترس‌پذیری ذخیره شد.", true);
    } catch (error) {
      showMsg(form, error.message, false);
    }
  });
}

function bindOrders() {
  document.querySelector(".acc-body")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-track-code]");
    if (!button) return;
    localStorage.setItem("nexora-track-pending", button.dataset.trackCode);
    navigate("/track");
  });
}

// فهرست علاقه‌مندی‌ها از بک‌اند خوانده و روی کارت‌ها نمایش داده می‌شود
async function renderFavoritesGrid() {
  const grid = document.querySelector(".acc-fav-grid");
  if (!grid || !grid.isConnected) return;

  try {
    const [favorites, loaded] = await Promise.all([
      loadFavoriteItems(),
      catalog ? Promise.resolve(catalog) : loadCatalog(),
    ]);
    catalog = loaded;

    const ids = favorites.map((item) => item.product_id);
    const items = catalog.products.filter((p) => ids.includes(p.id));

    grid.innerHTML = items.length
      ? items.map((p) => productCard(p, catalog.labels[p.category])).join("")
      : `<div class="acc-card acc-empty acc-fav-empty">
           <p>هنوز محصولی به علاقه‌مندی‌ها اضافه نشده است.</p>
           <a href="#/products" class="btn btn-outline btn-md">مشاهده محصولات</a>
         </div>`;

    syncFavoriteButtons();
  } catch (error) {
    grid.innerHTML = errorBox(error.message);
  }
}

// با هر تغییر علاقه‌مندی، فهرست به‌روز می‌شود
window.addEventListener("favorites-change", renderFavoritesGrid);

// ---------- ورودی صفحه ----------
async function buildBody(key, profile, filter) {
  if (key === "profile") {
    const [addresses, access] = await Promise.all([getAddresses(), getAccessibility()]);
    return profileBody(profile, addresses, access);
  }
  if (key === "edit") return editBody(profile);
  if (key === "addresses") return addressesBody(await getAddresses());
  if (key === "orders") return ordersBody(await getOrders(), filter && ORDER_FILTERS[filter] ? filter : null);
  if (key === "track") return trackBody();
  if (key === "about") return aboutBody();
  return profileBody(profile, await getAddresses(), await getAccessibility());
}

function bindFor(key) {
  if (key === "profile") bindProfile();
  if (key === "edit") bindEdit();
  if (key === "addresses") bindAddresses();
  if (key === "orders") bindOrders();
  if (key === "track") bindTrackWidget();
}

export async function renderAccount({ section = "hub", filter = null } = {}) {
  if (!isLoggedIn()) {
    navigate("/auth");
    return;
  }

  if (section === "logout") {
    await logout();
    navigate("/auth");
    return;
  }

  // /account در گوشی صفحه اصلی آیکون‌ها را نشان می‌دهد و در دسکتاپ بخش اطلاعات شخصی
  const wantsHub = section === "hub";
  if (wantsHub && !isMobile()) section = "profile";

  try {
    const profile = await getProfile();

    if (wantsHub && isMobile()) {
      setView(hubMarkup(profile));
      return;
    }

    const key = SECTIONS.some((s) => s.key === section) ? section : "profile";

    if (key === "favorites") {
      setView(layout(key, favoritesBody(), profile));
      bindBack();
      await renderFavoritesGrid();
      return;
    }

    const body = await buildBody(key, profile, filter);
    setView(layout(key, body, profile));
    bindBack();
    bindFor(key);
  } catch (error) {
    setView(errorBox(error.message));
  }
}