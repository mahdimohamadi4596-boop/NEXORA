// فوتر کامل سایت
// اطلاعات تماس نمایشی است و تا تأیید شما، مقدار واقعی ندارد.
import { escapeHtml } from "../core/utils.js";

export function footerMarkup(categories = []) {
  const categoryLinks = categories
    .map(
      (category) =>
        `<li><a href="#/category/${escapeHtml(category.slug)}">${escapeHtml(category.label)}</a></li>`
    )
    .join("");

  return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-grid">
          <div class="footer-col footer-brand">
            <div class="footer-logo">NEXORA</div>
            <p>فروشگاه نمایشی لوازم جانبی کامپیوتر. این سایت برای نمایش و آزمایش طراحی شده و هیچ تراکنش واقعی انجام نمی‌شود.</p>
          </div>
          <div class="footer-col">
            <h4>دسترسی سریع</h4>
            <ul>
              <li><a href="#/">خانه</a></li>
              <li><a href="#/products">همه محصولات</a></li>
              <li><a href="#/categories">دسته‌بندی‌ها</a></li>
              <li><a href="#/account">حساب کاربری</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>دسته‌بندی‌ها</h4>
            <ul>${categoryLinks}</ul>
          </div>
          <div class="footer-col">
            <h4>تماس با ما</h4>
            <ul>
              <li><a href="https://mahdi-mohammadi.ir/" target="_blank" rel="noopener">mahdi-mohammadi.ir</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">© ۱۴۰۵ تمامی حقوق این وب‌سایت متعلق به NEXORA است.</div>
      </div>
    </footer>
  `;
}