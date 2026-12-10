// لایه داده: همه داده‌ها از بک‌اند خوانده می‌شوند و یک‌بار در کش نگه داشته می‌شوند
import { request } from "./api.js";

let catalogCache = null;
let bannersCache = null;
let promotionsCache = null;
let reviewsCache = null;

// نظرات و امتیاز میانگین از بک‌اند؛ بک‌اند همه نظرها را در یک صفحه می‌دهد
export async function loadReviews() {
  if (!reviewsCache) {
    const data = await request("/products/1/reviews?page=1&page_size=50");
    reviewsCache = data.items;
    reviewsCache.average = data.average;
  }
  return reviewsCache;
}

// محصولات و دسته‌ها: همه محصولات با یک درخواست گرفته می‌شوند
export async function loadCatalog() {
  if (!catalogCache) {
    const [categories, page] = await Promise.all([
      request("/categories"),
      request("/products?page=1&page_size=100"),
    ]);

    const labels = Object.fromEntries(categories.map((c) => [c.slug, c.label]));

    const reviews = await loadReviews();
    const rating = reviews.average ?? 0;

    const products = page.items.map((product) => ({
      ...product,
      rating,
      reviewCount: reviews.length,
    }));

    catalogCache = { products, categories, labels };
  }
  return catalogCache;
}

export async function loadBanners() {
  if (!bannersCache) {
    bannersCache = await request("/banners");
  }
  return bannersCache;
}

export async function loadPromotions() {
  if (!promotionsCache) {
    promotionsCache = await request("/promotions");
  }
  return promotionsCache;
}

// پاک کردن کش؛ بعد از تغییرات مثل ثبت سفارش یا تغییر موجودی فراخوانی می‌شود
export function clearCatalogCache() {
  catalogCache = null;
}