// بخش مزایای فروشگاه داخل کادر مخصوص خود
import { boxSection } from "./home-sections.js";

const ICONS = {
  truck: `<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>`,
  shield: `<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>`,
  headset: `<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>`,
  lock: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>`,
};

const FEATURES = [
  { icon: "truck", title: "ارسال یکسان", text: "هزینه ارسال ۴۵٬۰۰۰ تومان، فقط یک‌بار برای هر سفارش" },
  { icon: "shield", title: "گارانتی ۲۴ ماهه", text: "گارانتی ۲۴ ماهه برای محصولات NEXORA" },
  { icon: "headset", title: "پشتیبانی", text: "پاسخگویی به سؤالات شما درباره محصولات و سفارش‌ها" },
  { icon: "lock", title: "پرداخت امن", text: "پرداخت نمایشی برای آزمایش مسیر خرید" },
];

export function featuresSection() {
  const items = FEATURES.map(
    (feature) => `
      <div class="feature-item">
        <span class="feature-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[feature.icon]}</svg>
        </span>
        <h3>${feature.title}</h3>
        <p>${feature.text}</p>
      </div>
    `
  ).join("");

  return boxSection({
    variant: "features",
    title: "چرا NEXORA؟",
    subtitle: "خریدی مطمئن از ابتدا تا تحویل",
    href: "#/products",
    body: `<div class="features-grid">${items}</div>`,
  });
}