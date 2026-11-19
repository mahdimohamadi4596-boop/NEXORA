// صفحه همه دسته‌بندی‌ها
import { loadCatalog } from "../core/data.js";
import { setView } from "../core/router.js";
import { categoryGrid } from "../components/category-grid.js";
import { errorBox, loadingBox } from "../components/ui.js";

export async function renderCategories() {
  setView(loadingBox());

  try {
    const { categories } = await loadCatalog();

    setView(`
      <section class="page-section">
        ${categoryGrid(categories, {
          title: "دسته‌بندی‌ها",
          subtitle: "محصول مورد نظرتان را بر اساس نوع آن پیدا کنید",
        })}
      </section>
    `);
  } catch (error) {
    setView(errorBox(error.message));
  }
}