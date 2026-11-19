// صفحه محصولات یک دسته مشخص
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { formatNumber } from "../core/utils.js";
import { productCard } from "../components/product-card.js";
import { button, errorBox, loadingBox, sectionTitle } from "../components/ui.js";
import { renderNotFound } from "./not-found.js";

export async function renderCategory({ slug }) {
  setView(loadingBox());

  try {
    const { products, labels } = await loadCatalog();

    if (!labels[slug]) {
      renderNotFound();
      return;
    }

    const items = products.filter((product) => product.category === slug);

    setView(`
      <section class="page-section">
        ${sectionTitle(labels[slug], `${formatNumber(items.length)} محصول`)}
        <div class="product-grid">
          ${items.map((product) => productCard(product, labels[slug])).join("")}
        </div>
        <div class="section-actions">
          ${button({ label: "همه دسته‌بندی‌ها", href: "#/categories", variant: "outline" })}
        </div>
      </section>
    `);
  } catch (error) {
    setView(errorBox(error.message));
  }
}

export default renderCategory;