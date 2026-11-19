// نقطه ورود اصلی NEXORA
// در روزهای بعد، Router، Store و کامپوننت‌ها از اینجا فراخوانی می‌شوند.

const SITE_NAME = "NEXORA";

function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;

  mount.innerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <a href="index.html" class="header-logo">${SITE_NAME}</a>
        <nav class="header-nav">
          <a href="index.html">خانه</a>
          <a href="#">محصولات</a>
          <a href="#">دسته‌بندی‌ها</a>
          <a href="#">سبد خرید</a>
          <a href="#">حساب کاربری</a>
          <a href="#">جستجو</a>
        </nav>
        <a href="#" class="header-auth">ثبت‌نام کنید / وارد شوید</a>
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
        <p>فروشگاه لوازم جانبی کامپیوتر</p>
      </div>
    </footer>
  `;
}

function renderDayOnePlaceholder() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = `
    <section class="card-placeholder">
      <h2>روز اول آماده است</h2>
      <p>ساختار پروژه، سیستم بصری و شل صفحه با موفقیت بارگذاری شدند.</p>
    </section>
  `;
}

function init() {
  renderHeader();
  renderDayOnePlaceholder();
  renderFooter();
}

document.addEventListener("DOMContentLoaded", init);