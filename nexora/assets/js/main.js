// نقطه ورود اصلی NEXORA
import { registerRoute, startRouter } from "./core/router.js";
import { renderHome } from "./pages/home.js";
import { renderProducts } from "./pages/products.js";
import { renderCategories } from "./pages/categories.js";
import { renderCategory } from "./pages/category.js";
import { renderNotFound } from "./pages/not-found.js";

const SITE_NAME = "NEXORA";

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
          <a href="#/cart">سبد خرید</a>
          <a href="#/account">حساب کاربری</a>
          <a href="#/products">جستجو</a>
        </nav>
        <a href="#/account" class="header-auth">ثبت‌نام کنید / وارد شوید</a>
      </div>
    </header>
  `;
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;

  mount.innerHTML = `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-logo">${SITE_NAME}</div>
        <p>فروشگاه نمایشی لوازم جانبی کامپیوتر</p>
      </div>
    </footer>
  `;
}

function init() {
  renderHeader();
  renderFooter();

  registerRoute("/", renderHome);
  registerRoute("/products", renderProducts);
  registerRoute("/categories", renderCategories);
  registerRoute("/category/:slug", renderCategory);
  registerRoute("*", renderNotFound);

  startRouter();
}

document.addEventListener("DOMContentLoaded", init);