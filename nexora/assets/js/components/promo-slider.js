// اسلایدر تخفیف‌ها در گوشی: هر ۳ ثانیه به کارت بعدی می‌رود
// در دسکتاپ فقط دو بنر کنار هم نمایش داده می‌شوند و جابه‌جایی خودکار غیرفعال است.
const AUTOPLAY_MS = 3000;
const mobileQuery = window.matchMedia("(max-width: 768px)");

export function initPromoSlider(root) {
  const grid = root.querySelector(".promo-grid");
  if (!grid) return;

  const cards = [...grid.children];
  if (cards.length < 2) return;

  let index = 0;
  let timer = null;

  // کارتی که بیشتر دیده می‌شود (چه با کشیدن انگشت، چه با خودکار) به‌عنوان کارت فعلی ثبت می‌شود
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          index = cards.indexOf(entry.target);
        }
      });
    },
    { root: grid, threshold: [0.6] }
  );
  cards.forEach((card) => observer.observe(card));

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };

  function tick() {
    // اگر صفحه عوض شده باشد، تایمر متوقف می‌شود
    if (!root.isConnected) return stop();
    index = (index + 1) % cards.length;
    cards[index].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }

  const start = () => {
    stop();
    if (!mobileQuery.matches) return;
    timer = setInterval(tick, AUTOPLAY_MS);
  };

  // هنگام کشیدن با انگشت، خودکار متوقف شود و بعد از رها کردن دوباره ادامه یابد
  grid.addEventListener("touchstart", stop, { passive: true });
  grid.addEventListener("touchend", start);
  mobileQuery.addEventListener("change", start);

  start();
}