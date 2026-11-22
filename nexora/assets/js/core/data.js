// لایه داده: خواندن فایل‌های JSON یک‌بار و نگهداری در کش
// امتیاز میانگین نظرات به هر محصول اضافه می‌شود تا کارت‌ها بتوانند آن را نشان دهند.
const PRODUCTS_URL = "data/products.json";
const BANNERS_URL = "data/banners.json";
const PROMOTIONS_URL = "data/promotions.json";
const REVIEWS_URL = "data/reviews.json";

let productsCache = null;
let bannersCache = null;
let promotionsCache = null;
let reviewsCache = null;

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`خطا در بارگذاری داده‌ها (کد ${response.status})`);
  }
  return response.json();
}

export async function loadData() {
  if (!productsCache) {
    productsCache = await fetchJson(PRODUCTS_URL);
  }
  return productsCache;
}

export async function loadReviews() {
  if (!reviewsCache) {
    const data = await fetchJson(REVIEWS_URL);
    reviewsCache = data.reviews;
  }
  return reviewsCache;
}

export async function loadCatalog() {
  const data = await loadData();
  const reviews = await loadReviews();

  const labels = Object.fromEntries(
    data.categories.map((category) => [category.slug, category.label])
  );

  const rating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const products = data.products.map((product) => ({
    ...product,
    rating,
    reviewCount: reviews.length,
  }));

  return {
    products,
    categories: data.categories,
    labels,
  };
}

export async function loadBanners() {
  if (!bannersCache) {
    const data = await fetchJson(BANNERS_URL);
    bannersCache = data.banners;
  }
  return bannersCache;
}

export async function loadPromotions() {
  if (!promotionsCache) {
    const data = await fetchJson(PROMOTIONS_URL);
    promotionsCache = data.promotions;
  }
  return promotionsCache;
}