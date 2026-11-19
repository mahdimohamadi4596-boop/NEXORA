
// صفحه همه محصولات (نسخه روز دوم: نمایش کامل بدون فیلتر)
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { formatNumber } from "../core/utils.js";
import { productCard } from "../components/product-card.js";
import { errorBox, loadingBox, sectionTitle } from "../components/ui.js";

export async function renderProducts() {
  setView(loadingBox());

  try {
    const { products, labels } = await loadCatalog();

    setView(`
      <section class="page-section">
        ${sectionTitle("همه محصولات", `${formatNumber(products.length)} محصول`)}
        <div class="product-grid">
          ${products.map((product) => productCard(product, labels[product.category])).join("")}
        </div>
      </section>
    `);
  } catch (error) {
    setView(errorBox(error.message));
  }
}