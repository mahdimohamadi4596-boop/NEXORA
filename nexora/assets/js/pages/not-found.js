// صفحه یافت نشد
import { setView } from "../core/router.js";
import { button } from "../components/ui.js";

export function renderNotFound() {
  setView(`
    <section class="empty-state">
      <p>صفحه‌ای با این آدرس پیدا نشد.</p>
      <div class="section-actions">
        ${button({ label: "بازگشت به خانه", href: "#/" })}
      </div>
    </section>
  `);
}