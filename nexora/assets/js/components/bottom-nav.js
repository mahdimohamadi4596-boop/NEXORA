// نوار پایین موبایل با آیکون‌های دایره‌ای (بدون متن نمایشی)
const ITEMS = [
  {
    key: "home",
    href: "#/",
    label: "خانه",
    icon: `<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>`,
  },
  {
    key: "products",
    href: "#/products",
    label: "محصولات",
    icon: `<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`,
  },
  {
    key: "categories",
    href: "#/categories",
    label: "دسته‌بندی‌ها",
    icon: `<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>`,
  },
  {
    key: "cart",
    href: "#/cart",
    label: "سبد خرید",
    icon: `<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6"/>`,
  },
  {
    key: "account",
    href: "#/account",
    label: "حساب کاربری",
    icon: `<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`,
  },
];

export function bottomNavMarkup() {
  return ITEMS.map(
    (item) => `
      <a href="${item.href}" class="bottom-nav-item" data-key="${item.key}"
         aria-label="${item.label}" title="${item.label}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
      </a>
    `
  ).join("");
}

// کلید دکمه فعال را از مسیر فعلی تعیین می‌کند
export function activeNavKey(path) {
  if (path === "/") return "home";
  if (path.startsWith("/products") || path.startsWith("/product/") || path.startsWith("/search/")) {
    return "products";
  }
  if (path.startsWith("/categor")) return "categories";
  if (path.startsWith("/cart")) return "cart";
  if (path.startsWith("/account")) return "account";
  return "";
}