// صفحه همه محصولات: ساید‌بار فیلتر (دسکتاپ) و پنل تمام‌صفحه از بالا (موبایل)
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { escapeHtml, formatNumber } from "../core/utils.js";
import { productCard } from "../components/product-card.js";
import { errorBox, skeletonProducts } from "../components/ui.js";

const PRICE_RANGES = [
  { key: "all", label: "همه قیمت‌ها", min: 0, max: Infinity },
  { key: "low", label: "کمتر از ۵۰۰ هزار", min: 0, max: 500000 },
  { key: "mid", label: "۵۰۰ هزار تا ۱.۵ میلیون", min: 500000, max: 1500000 },
  { key: "high", label: "۱.۵ تا ۳ میلیون", min: 1500000, max: 3000000 },
  { key: "premium", label: "بیشتر از ۳ میلیون", min: 3000000, max: Infinity },
];

const CONNECTIONS = [
  { key: "all", label: "همه" },
  { key: "wired", label: "سیمی" },
  { key: "wireless", label: "بی‌سیم" },
];

const SORTS = [
  { key: "all", label: "همه" },
  { key: "popular", label: "پرفروش‌ترین" },
  { key: "newest", label: "جدیدترین" },
  { key: "cheapest", label: "ارزان‌ترین" },
  { key: "expensive", label: "گران‌ترین" },
];

const FLAGS = [
  { key: "inStock", label: "فقط موجودها" },
  { key: "discount", label: "تخفیف‌دار" },
  { key: "isNew", label: "جدید" },
  { key: "rgb", label: "نورپردازی RGB" },
];

const WIRELESS = /2\.4GHz|Bluetooth|بی.?سیم/i;
const WIRED = /سیمی|USB|AUX|3\.5mm/i;

let catalog = null;
let state = null;
let root = null;
let baseCategory = null;
let baseQuery = "";

function defaultState() {
  return {
    categories: new Set(baseCategory ? [baseCategory] : []),
    brands: new Set(),
    price: "all",
    connection: "all",
    sort: "all",
    inStock: false,
    discount: false,
    isNew: false,
    rgb: false,
  };
}

function connectionTypes(product) {
  const text = product.specifications.connection ?? "";
  const types = new Set();
  if (WIRELESS.test(text)) types.add("wireless");
  if (WIRED.test(text)) types.add("wired");
  return types;
}

function matches(product, s) {
  if (baseQuery) {
    const query = baseQuery.toLowerCase();
    const haystack = [product.name, product.brand, catalog.labels[product.category]]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(query)) return false;
  }

  if (s.categories.size && !s.categories.has(product.category)) return false;
  if (s.brands.size && !s.brands.has(product.brand)) return false;

  const range = PRICE_RANGES.find((r) => r.key === s.price);
  if (product.price < range.min || product.price >= range.max) return false;

  if (s.inStock && product.stock <= 0) return false;
  if (s.discount && !(product.discount_percent > 0)) return false;
  if (s.isNew && !product.is_new) return false;
  if (s.connection !== "all" && !connectionTypes(product).has(s.connection)) return false;
  if (s.rgb && (product.specifications.lighting ?? "") !== "RGB") return false;

  return true;
}

function sortProducts(list, sort) {
  const items = [...list];
  switch (sort) {
    case "all":
      return items;
    case "newest":
      return items.sort((a, b) => (b.is_new - a.is_new) || b.id - a.id);
    case "cheapest":
      return items.sort((a, b) => a.price - b.price);
    case "expensive":
      return items.sort((a, b) => b.price - a.price);
    default:
      return items.sort((a, b) => b.sold - a.sold);
  }
}

function chip(type, group, value, label, checked = false) {
  return `
    <label class="chip">
      <input type="${type}" name="${group}" data-group="${group}" value="${escapeHtml(value)}" ${checked ? "checked" : ""}>
      <span>${escapeHtml(label)}</span>
    </label>
  `;
}

function section(title, body, extraClass = "") {
  return `
    <fieldset class="filter-group">
      <legend>${escapeHtml(title)}</legend>
      <div class="chips ${extraClass}">${body}</div>
    </fieldset>
  `;
}

function pageMarkup(title) {
  const brands = [...new Set(catalog.products.map((p) => p.brand))].sort();

  const categoryBody = catalog.categories
    .map(
      (c) => `
        <label class="box-check">
          <input type="checkbox" name="categories" data-group="categories" value="${escapeHtml(c.slug)}" ${state.categories.has(c.slug) ? "checked" : ""}>
          <span>${escapeHtml(c.label)}</span>
        </label>
      `
    )
    .join("");
  const brandBody = brands.map((b) => chip("checkbox", "brands", b, b)).join("");
  const priceBody = PRICE_RANGES
    .map((r) => chip("radio", "price", r.key, r.label, r.key === "all"))
    .join("");
  const connectionBody = CONNECTIONS
    .map((c) => chip("radio", "connection", c.key, c.label, c.key === "all"))
    .join("");
  const flagsBody = FLAGS
    .map(
      (f) => `
        <label class="flag-row">
          <span>${escapeHtml(f.label)}</span>
          <input type="checkbox" data-group="flag" data-flag="${f.key}">
        </label>
      `
    )
    .join("");

  return `
    <div class="products-page">
      <aside class="filter-sidebar" aria-label="فیلترها">
        <div class="filter-head">
          <h2>فیلترها</h2>
          <button type="button" class="filter-close" data-action="close" aria-label="بستن">✕</button>
        </div>

        <div class="filter-form">
          ${section("دسته‌بندی", categoryBody, "box-grid")}
          ${section("برند", brandBody)}
          ${section("قیمت", priceBody)}
          ${section("نوع اتصال", connectionBody)}
          <fieldset class="filter-group">
            <legend>ویژگی‌ها</legend>
            <div class="flags">${flagsBody}</div>
          </fieldset>
        </div>

        <div class="filter-foot">
          <button type="button" class="filter-clear" data-action="clear">پاک کردن همه</button>
          <button type="button" class="filter-apply" data-action="close">مشاهده محصولات</button>
        </div>
      </aside>

      <section class="products-main">
        <header class="products-toolbar">
          <div>
            <h1>${escapeHtml(title)}</h1>
            <p class="results-count"></p>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="filter-open" data-action="open">فیلترها</button>
            <select class="sort-select" data-group="sort" aria-label="مرتب‌سازی">
              ${SORTS.map((s) => `<option value="${s.key}">${s.label}</option>`).join("")}
            </select>
          </div>
        </header>
        <div class="results-grid product-grid"></div>
      </section>
    </div>
  `;
}

function updateResults() {
  const items = sortProducts(
    catalog.products.filter((product) => matches(product, state)),
    state.sort
  );

  root.querySelector(".results-grid").innerHTML = items.length
    ? items.map((product) => productCard(product, catalog.labels[product.category])).join("")
    : `<div class="empty-state"><p>محصولی با این فیلترها پیدا نشد.</p></div>`;

  root.querySelector(".results-count").textContent = `${formatNumber(items.length)} محصول`;
  root.querySelector(".filter-apply").textContent = `مشاهده ${formatNumber(items.length)} محصول`;
}

function setFilterOpen(open) {
  root.querySelector(".filter-sidebar").classList.toggle("is-open", open);
  document.body.classList.toggle("filter-open", open);
}

function clearFilters() {
  state = defaultState();
  root.querySelectorAll(".filter-form input").forEach((input) => {
    input.checked = input.defaultChecked;
  });
  root.querySelector(".sort-select").value = state.sort;
  updateResults();
}

function onChange(event) {
  const el = event.target;
  const group = el.dataset.group;
  if (!group) return;

  if (group === "categories" || group === "brands") {
    el.checked ? state[group].add(el.value) : state[group].delete(el.value);
  } else if (group === "flag") {
    state[el.dataset.flag] = el.checked;
  } else {
    state[group] = el.value;
  }

  updateResults();
}

function onClick(event) {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "open") setFilterOpen(true);
  if (action === "close") setFilterOpen(false);
  if (action === "clear") clearFilters();
}

export async function renderProducts({ category = null, query = "" } = {}) {
  setView(skeletonProducts());

  try {
    catalog = await loadCatalog();
    baseCategory = category;
    baseQuery = query.trim();
    state = defaultState();

    let title = "همه محصولات";
    if (baseCategory) title = catalog.labels[baseCategory];
    if (baseQuery) title = `نتایج جستجو برای «${baseQuery}»`;

    setView(pageMarkup(title));

    root = document.querySelector(".products-page");
    root.addEventListener("change", onChange);
    root.addEventListener("click", onClick);
    updateResults();
  } catch (error) {
    setView(errorBox(error.message));
  }
}