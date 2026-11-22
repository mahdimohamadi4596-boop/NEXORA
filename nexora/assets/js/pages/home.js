// صفحه خانه: Hero، دسته‌بندی‌ها، بخش‌های محصولات و مزایا
import { loadBanners, loadCatalog, loadPromotions } from "../core/data.js";
import { setView } from "../core/router.js";
import { categorySlider } from "../components/category-grid.js";
import { initCategorySlider } from "../components/category-slider.js";
import { heroMarkup, initHero } from "../components/hero.js";
import { initPromoSlider } from "../components/promo-slider.js";
import {
  bestSellersSection,
  newArrivalsSection,
  featuredSection,
  promoSection,
} from "../components/home-sections.js";
import { featuresSection } from "../components/features.js";
import { errorBox, skeletonHome } from "../components/ui.js";

const HERO_VARIANTS = ["full", "split"];

// نسخه Hero را از آدرس می‌خواند: ?hero=full یا ?hero=split
function getHeroVariant() {
  const param = new URLSearchParams(window.location.search).get("hero");
  return HERO_VARIANTS.includes(param) ? param : "full";
}

export async function renderHome() {
  setView(skeletonHome());

  try {
    const [{ products, categories, labels }, banners, promotions] = await Promise.all([
      loadCatalog(),
      loadBanners(),
      loadPromotions(),
    ]);

    setView(`
      ${heroMarkup(banners, getHeroVariant())}

      <section class="page-section home-categories">
        ${categorySlider(categories, { title: "دسته‌بندی‌ها" })}
      </section>

      ${bestSellersSection(products, labels)}
      ${newArrivalsSection(products, labels)}
      ${featuredSection(products, labels)}
      ${promoSection(promotions)}
      ${featuresSection()}
    `);

    const hero = document.querySelector(".hero");
    if (hero) initHero(hero);

    const slider = document.querySelector(".category-slider");
    if (slider) initCategorySlider(slider);

    const promo = document.querySelector(".box-promo");
    if (promo) initPromoSlider(promo);
  } catch (error) {
    setView(errorBox(error.message));
  }
}