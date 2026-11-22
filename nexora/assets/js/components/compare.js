// مقایسه محصولات: انتخاب تا ۳ محصول از کارت‌ها، دکمه شناور پایین‌چپ و ساید‌بار جدول مقایسه
import { loadCatalog } from "../core/data.js";
import { escapeHtml, formatNumber, formatPrice } from "../core/utils.js";

const STORAGE_KEY = "nexora-compare";
const MAX_ITEMS = 3;

const PLUS_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const COMPARE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h11M11 4l4 3-4 3M20 17H9M13 14l-4 3 4 3"/></svg>`;

let catalog = null;
let fab = null;
let overlay = null;
let panel = null;
let note = null;

// ---------- وضعیت انتخاب (در localStorage) ----------
export function getCompareIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(ids) ? ids.map(Number) : [];
  } catch {
    return [];
  }
}

function saveIds(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export function isComparing(id) {
  return getCompareIds().includes(Number(id));
}

export function toggleIcon(selected) {
  return selected ? CHECK_ICON : PLUS_ICON;
}

// ---------- ارزش خرید (همان سیاست نمودار صفحه جزئیات) ----------
function specCount(product) {
  return Object.values(product.specifications).filter((v) => v !== "-" && v !== "").length;
}

// ---------- ساید‌بار ----------
function setNote(text) {
  note.textContent = text;
  note.hidden = !text;
}

function openPanel() {
  renderPanel();
  panel.classList.add("is-open");
  panel.setAttribute("aria-hidden", "false");
  overlay.classList.add("is-open");
}

function closePanel() {
  panel.classList.remove("is-open");
  panel.setAttribute("aria-hidden", "true");
  overlay.classList.remove("is-open");
  setNote("");
}

function renderPanel() {
  const body = panel.querySelector(".cmp-body");
  const items = getCompareIds()
    .map((id) => catalog.products.find((p) => p.id === id))
    .filter(Boolean);

  if (!items.length) {
    body.innerHTML = `
      <div class="cmp-empty">
        <p>هنوز محصولی برای مقایسه انتخاب نشده است.</p>
        <p>با زدن دکمه + گوشه بالا-چپ کارت‌ها، تا ${formatNumber(MAX_ITEMS)} محصول را انتخاب کنید.</p>
      </div>
    `;
    return;
  }

  const raw = items.map((p) => (specCount(p) / p.price) * 1e6);
  const max = Math.max(...raw);
  const best = raw.indexOf(max);

  const head = items
    .map(
      (p) => `
        <th class="cmp-col">
          <div class="cmp-thumb">${p.image ? `<img src="${escapeHtml(p.image)}" alt="" onerror="this.remove()">` : ""}</div>
          <span class="cmp-name">${escapeHtml(p.name)}</span>
          <button type="button" class="cmp-remove" data-remove="${p.id}">حذف</button>
        </th>
      `
    )
    .join("");

  const fields = [
    ["قیمت", (p) => formatPrice(p.price)],
    ["برند", (p) => escapeHtml(p.brand)],
    ["موجودی", (p) => (p.stock > 0 ? "موجود" : "ناموجود")],
    ["نوع اتصال", (p) => escapeHtml(p.specifications.connection ?? "—")],
    ["نورپردازی", (p) => escapeHtml(p.specifications.lighting ?? "—")],
    ["تعداد مشخصات فنی", (p) => formatNumber(specCount(p))],
    ["امتیاز کاربران", (p) => (p.rating ? `${formatNumber(Math.round(p.rating * 10) / 10)} از ۵` : "—")],
  ];

  const rows = fields
    .map(
      ([label, format]) => `
        <tr>
          <th scope="row">${label}</th>
          ${items.map((p) => `<td>${format(p)}</td>`).join("")}
        </tr>
      `
    )
    .join("");

  const valueRow = `
    <tr class="cmp-value">
      <th scope="row">ارزش خرید</th>
      ${raw
        .map((v, i) => {
          const pct = Math.round((v / max) * 100);
          return `
            <td class="${i === best ? "is-best" : ""}">
              <div class="cmp-bar"><span style="width: ${pct}%"></span></div>
              <small>${formatNumber(pct)}٪</small>
            </td>
          `;
        })
        .join("")}
    </tr>
  `;

  body.innerHTML = `
    <div class="cmp-table-wrap">
      <table class="cmp-table">
        <thead><tr><th></th>${head}</tr></thead>
        <tbody>${rows}${valueRow}</tbody>
      </table>
    </div>
    ${items.length < 2 ? `<p class="cmp-hint">برای مقایسه، حداقل دو محصول انتخاب کنید.</p>` : ""}
  `;
}

// ---------- همگام‌سازی دکمه‌ها، دکمه شناور و ساید‌بار ----------
function syncUi() {
  const ids = getCompareIds();

  document.querySelectorAll("[data-compare-id]").forEach((button) => {
    const selected = ids.includes(Number(button.dataset.compareId));
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.innerHTML = toggleIcon(selected);
  });

  fab.querySelector(".cmp-count").textContent = formatNumber(ids.length);
  fab.hidden = ids.length === 0;

  if (panel.classList.contains("is-open")) renderPanel();
}

function toggleProduct(id) {
  const numId = Number(id);
  const ids = getCompareIds();

  if (ids.includes(numId)) {
    saveIds(ids.filter((x) => x !== numId));
    setNote("");
  } else if (ids.length >= MAX_ITEMS) {
    openPanel();
    setNote(`حداکثر ${formatNumber(MAX_ITEMS)} محصول می‌توانید مقایسه کنید. یکی را حذف کنید.`);
    return;
  } else {
    saveIds([...ids, numId]);
  }

  syncUi();
}

// ---------- راه‌اندازی ----------
export async function initCompare() {
  try {
    catalog = await loadCatalog();
  } catch {
    return;
  }

  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <button type="button" class="cmp-fab" aria-label="مقایسه محصولات" hidden>
      ${COMPARE_ICON}
      <span class="cmp-count">0</span>
    </button>
    <div class="cmp-overlay"></div>
    <aside class="cmp-panel" aria-label="مقایسه محصولات" aria-hidden="true">
      <header class="cmp-head">
        <h2>مقایسه محصولات</h2>
        <button type="button" class="cmp-close" aria-label="بستن">✕</button>
      </header>
      <p class="cmp-note" hidden></p>
      <div class="cmp-body"></div>
      <footer class="cmp-foot">
        <button type="button" class="cmp-clear">پاک کردن همه</button>
      </footer>
    </aside>
    `
  );

  fab = document.querySelector(".cmp-fab");
  overlay = document.querySelector(".cmp-overlay");
  panel = document.querySelector(".cmp-panel");
  note = panel.querySelector(".cmp-note");

  document.addEventListener("click", (event) => {
    const target = event.target;

    const toggle = target.closest("[data-compare-id]");
    if (toggle) return toggleProduct(toggle.dataset.compareId);

    const remove = target.closest("[data-remove]");
    if (remove) return toggleProduct(remove.dataset.remove);

    if (target.closest(".cmp-fab")) return openPanel();
    if (target.closest(".cmp-close") || target === overlay) return closePanel();

    if (target.closest(".cmp-clear")) {
      saveIds([]);
      setNote("");
      syncUi();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePanel();
  });

  syncUi();
}