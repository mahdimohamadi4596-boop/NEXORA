// صفحه نتایج جستجو: همان صفحه «همه محصولات» با عبارت جستجو به‌عنوان فیلتر
import { renderProducts } from "./products.js";

export async function renderSearch({ term = "" }) {
  await renderProducts({ query: decodeURIComponent(term) });
}