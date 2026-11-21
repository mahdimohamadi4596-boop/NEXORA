// صفحه نتایج جستجو: نام، برند و نام دسته محصولات را بررسی می‌کند
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { formatNumber } from "../core/utils.js";
import { productCard } from "../components/product-card.js";
import { button, errorBox, loadingBox, sectionTitle } from "../components/ui.js";

function normalize(text) {
  return String(text ?? "").toLowerCase().trim();
}

export async function renderSearch({ term = "" }) {
  setView(loadingBox());

  try {
    const { products, labels } = await loadCatalog();
    const query = normalize(term);

    const items = products.filter((product) =>
      [product.name, product.brand, labels[product.category]].some((value) =>
        normalize(value).includes(query)
      )
    );

    const body = items.length
      ? `<div class="product-grid">
          ${items.map((product) => productCard(product, labels[product.category])).join("")}
        </div>`
      : `<div class="empty-state"><p>محصولی با این عبارت پیدا نشد.</p></div>`;

    setView(`
      <section class="page-section">
        ${sectionTitle(`نتایج جستجو برای «${term}»`, `${formatNumber(items.length)} محصول پیدا شد`)}
        ${body}
        <div class="section-actions">
          ${button({ label: "مشاهده همه محصولات", href: "#/products", variant: "outline" })}
        </div>
      </section>
    `);
  } catch (error) {
    setView(errorBox(error.message));
  }
}