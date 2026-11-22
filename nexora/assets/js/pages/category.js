// صفحه محصولات یک دسته: همان صفحه «همه محصولات» با همان فیلترها و چیدمان
import { loadCatalog } from "../core/data.js";
import { errorBox } from "../components/ui.js";
import { renderNotFound } from "./not-found.js";
import { renderProducts } from "./products.js";

export async function renderCategory({ slug }) {
  try {
    const { labels } = await loadCatalog();

    if (!labels[slug]) {
      renderNotFound();
      return;
    }

    await renderProducts({ category: slug });
  } catch (error) {
    document.getElementById("app").innerHTML = errorBox(error.message);
  }
}