// نقطه ورود اصلی NEXORA
import { registerRoute, startRouter, navigate } from "./core/router.js";
import { loadCatalog } from "./core/data.js";
import { updateCartBadge, syncCart, mergeGuestCart } from "./core/cart.js";
import { isLoggedIn, initFavoriteButtons, getFavorites, syncFavoriteButtons } from "./core/user.js";
import { renderHome } from "./pages/home.js";
import { renderProducts } from "./pages/products.js";
import { renderCategories } from "./pages/categories.js";
import { renderCategory } from "./pages/category.js";
import { renderSearch } from "./pages/search.js";
import { renderProduct } from "./pages/product.js";
import { renderCart } from "./pages/cart.js";
import { renderCheckout } from "./pages/checkout.js";
import { renderTrack } from "./pages/track.js";
import { renderAccount } from "./pages/account.js";
import { renderAuth } from "./pages/auth.js";
import { renderNotFound } from "./pages/not-found.js";
import { initCompare } from "./components/compare.js";
import { footerMarkup } from "./components/footer.js";
import { bottomNavMarkup, activeNavKey } from "./components/bottom-nav.js";

const SITE_NAME = "NEXORA";

const SEARCH_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;

function currentPath() {
  return window.location.hash.replace(/^#/, "") || "/";
}

// دکمه‌ی هدر: برای کاربر وارد شده «حساب من»، برای مهمان «ثبت‌نام / ورود»
function authLink() {
  return isLoggedIn()
    ? `<a href="#/account" class="header-auth">حساب من</a>`
    : `<a href="#/auth" class="header-auth">ثبت‌نام کنید / وارد شوید</a>`;
}

const CART_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6"/></svg>`;

// دکمه‌های سمت چپ هدر: مهمان «ورود / ثبت‌نام»، کاربر وارد شده در گوشی «سبد» و در دسکتاپ «حساب من»
function headerActions() {
  if (!isLoggedIn()) {
    return `<a href="#/auth" class="header-auth"><span class="auth-long">ثبت‌نام کنید / وارد شوید</span><span class="auth-short">ورود / ثبت‌نام</span></a>`;
  }
  return `
    <a href="#/account" class="header-auth is-member">حساب من</a>
    <a href="#/account/orders" class="header-cart" aria-label="سفارش‌های من">${CART_ICON}</a>
  `;
}

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;

  mount.innerHTML = `
    <header class="site-header ${currentPath() === "/" ? "is-home" : ""}">
      <div class="header-inner">
        <a href="#/" class="header-logo">
          <span class="logo-text">${SITE_NAME}</span>
          <img class="logo-img" src="assets/images/brand/logo.png" alt="${SITE_NAME}"
               onerror="this.parentElement.classList.add('no-logo')">
        </a>
        <nav class="header-nav">
          <a href="#/">خانه</a>
          <a href="#/products">محصولات</a>
          <a href="#/categories">دسته‌بندی‌ها</a>
          <a href="#/cart">سبد خرید <span class="cart-count" hidden>0</span></a>
          <a href="#/account">حساب کاربری</a>
        </nav>
        <div class="header-actions">${headerActions()}</div>
      </div>
      <div class="header-intro">
        <p class="header-tagline">تجربه‌ای متفاوت، ساده و هوشمند</p>
        <h2 class="header-title">همه چیز، در یک تجربه بهتر.</h2>
      </div>
      <div class="header-search-row">
        <form class="header-search" role="search">
          <input type="search" name="q" placeholder="جستجوی محصول، برند یا دسته..."
                 aria-label="جستجو" autocomplete="off">
          <button type="submit" class="header-search-btn" aria-label="جستجو">${SEARCH_ICON}</button>
        </form>
      </div>
    </header>
  `;

  mount.querySelector(".header-search").addEventListener("submit", (event) => {
    event.preventDefault();
    const term = event.currentTarget.elements.q.value.trim();
    if (term) navigate(`/search/${encodeURIComponent(term)}`);
  });
}

function renderBottomNav() {
  const mount = document.getElementById("mobile-nav");
  if (!mount) return;

  mount.innerHTML = bottomNavMarkup();
  updateActiveNav();
}

function updateActiveNav() {
  const key = activeNavKey(currentPath());
  document.querySelector(".site-header")?.classList.toggle("is-home", currentPath() === "/");
  document.querySelectorAll(".bottom-nav-item").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.key === key);
  });
}

async function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;

  let categories = [];
  try {
    ({ categories } = await loadCatalog());
  } catch (error) {
    categories = [];
  }

  mount.innerHTML = footerMarkup(categories);
}

function init() {
  renderHeader();
  updateCartBadge();
  renderBottomNav();
  renderFooter();
  initCompare();
  initFavoriteButtons();
  // سبد: کاربر وارد شده سبدش را از سرور می‌گیرد و سبد مهمان (اگر باشد) ادغام می‌شود
  if (isLoggedIn()) {
    mergeGuestCart().catch(() => syncCart().catch(() => {}));
  }

  // بعد از راه‌اندازی، علاقه‌مندی‌های کاربر وارد شده از سرور خوانده می‌شوند
  if (isLoggedIn()) {
    getFavorites().then(syncFavoriteButtons).catch(() => {});
  }

  // بعد از ورود یا خروج، هدر و شمارنده سبد دوباره ساخته می‌شوند
  window.addEventListener("session-change", () => {
    renderHeader();
    updateCartBadge();
  });

  registerRoute("/", renderHome);
  registerRoute("/products", renderProducts);
  registerRoute("/categories", renderCategories);
  registerRoute("/category/:slug", renderCategory);
  registerRoute("/search/:term", renderSearch);
  registerRoute("/product/:id", renderProduct);
  registerRoute("/cart", renderCart);
  registerRoute("/checkout", renderCheckout);
  registerRoute("/track", renderTrack);
  registerRoute("/auth", renderAuth);
  registerRoute("/account", renderAccount);
  registerRoute("/account/:section", renderAccount);
  registerRoute("/account/:section/:filter", renderAccount);
  registerRoute("*", renderNotFound);

  window.addEventListener("hashchange", updateActiveNav);
  startRouter();
}

document.addEventListener("DOMContentLoaded", init);