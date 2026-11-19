// صفحه خانه: Hero، اسلایدر دسته‌بندی‌ها و محصولات منتخب
import { loadBanners, loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { productCard } from "../components/product-card.js";
import { categorySlider } from "../components/category-grid.js";
import { initCategorySlider } from "../components/category-slider.js";
import { heroMarkup, initHero } from "../components/hero.js";
import { button, errorBox, loadingBox, sectionTitle } from "../components/ui.js";

const HERO_VARIANTS = ["full", "split"];

// نسخه Hero را از آدرس می‌خواند: ?hero=full یا ?hero=split
function getHeroVariant() {
  const param = new URLSearchParams(window.location.search).get("hero");
  return HERO_VARIANTS.includes(param) ? param : "full";
}

export async function renderHome() {
  setView(loadingBox());

  try {
    const [{ products, categories, labels }, banners] = await Promise.all([
      loadCatalog(),
      loadBanners(),
    ]);

    setView(`
      ${heroMarkup(banners, getHeroVariant())}

      <section class="page-section home-categories">
        ${categorySlider(categories, { title: "دسته‌بندی‌ها" })}
      </section>

      <section class="page-section home-products">
        ${sectionTitle("محصولات منتخب")}
        <div class="product-grid">
          ${products.slice(0, 8).map((product) => productCard(product, labels[product.category])).join("")}
        </div>
        <div class="section-actions">
          ${button({ label: "مشاهده همه محصولات", href: "#/products", variant: "outline" })}
        </div>
      </section>
    `);

    const hero = document.querySelector(".hero");
    if (hero) initHero(hero);

    const slider = document.querySelector(".category-slider");
    if (slider) initCategorySlider(slider);
  } catch (error) {
    setView(errorBox(error.message));
  }
}