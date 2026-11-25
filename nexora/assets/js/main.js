// نقطه ورود اصلی NEXORA
import { registerRoute, startRouter, navigate } from "./core/router.js";
import { loadCatalog } from "./core/data.js";
import { updateCartBadge } from "./core/cart.js";
import { isLoggedIn, initFavoriteButtons } from "./core/user.js";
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

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;

  mount.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <a href="#/" class="header-logo">${SITE_NAME}</a>
        <nav class="header-nav">
          <a href="#/">خانه</a>
          <a href="#/products">محصولات</a>
          <a href="#/categories">دسته‌بندی‌ها</a>
          <a href="#/cart">سبد خرید <span class="cart-count" hidden>0</span></a>
          <a href="#/account">حساب کاربری</a>
        </nav>
        ${authLink()}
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