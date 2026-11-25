// Hero Banner چنداسلایدی با جابه‌جایی خودکار و دستی
// variant: "full" (تصویر تمام‌عرض) یا "split" (متن و تصویر کنار هم)
import { escapeHtml } from "../core/utils.js";

const INTERVAL_MS = 3000;

export function heroMarkup(banners, variant = "full") {
  const slides = banners
    .map(
      (banner, index) => `
        <article class="hero-slide ${index === 0 ? "is-active" : ""}">
          <div class="hero-media">
            <picture>
              <source media="(max-width: 768px)" srcset="${escapeHtml(banner.image_mobile ?? banner.image)}">
              <img src="${escapeHtml(banner.image)}" alt="${escapeHtml(banner.title)}"
                   loading="${index === 0 ? "eager" : "lazy"}" onerror="this.remove()">
            </picture>
          </div>
          <div class="hero-content">
            <div class="hero-text">
              <h1 class="hero-title">${escapeHtml(banner.title)}</h1>
              <p class="hero-subtitle">${escapeHtml(banner.subtitle)}</p>
            </div>
            <a href="${escapeHtml(banner.cta_href)}" class="btn btn-primary btn-md hero-cta">${escapeHtml(banner.cta_label)}</a>
          </div>
        </article>
      `
    )
    .join("");

  const dots = banners
    .map(
      (_, index) =>
        `<button class="hero-dot ${index === 0 ? "is-active" : ""}" aria-label="اسلاید ${index + 1}"></button>`
    )
    .join("");

  return `
    <section class="hero hero-${variant}" aria-roledescription="carousel">
      <div class="hero-track">${slides}</div>
      <button class="hero-arrow hero-prev" aria-label="اسلاید قبلی">&#10095;</button>
      <button class="hero-arrow hero-next" aria-label="اسلاید بعدی">&#10094;</button>
      <div class="hero-dots">${dots}</div>
    </section>
  `;
}

export function initHero(root) {
  const slides = [...root.querySelectorAll(".hero-slide")];
  const dots = [...root.querySelectorAll(".hero-dot")];
  if (slides.length < 2) return;

  let current = 0;
  let timer = null;

  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === current));
  };

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };

  const start = () => {
    stop();
    timer = setInterval(() => {
      // اگر صفحه عوض شده باشد، تایمر متوقف می‌شود
      if (!root.isConnected) return stop();
      show(current + 1);
    }, INTERVAL_MS);
  };

  root.querySelector(".hero-prev").addEventListener("click", () => {
    show(current - 1);
    start();
  });

  root.querySelector(".hero-next").addEventListener("click", () => {
    show(current + 1);
    start();
  });

  dots.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      show(i);
      start();
    })
  );

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);

  start();
}