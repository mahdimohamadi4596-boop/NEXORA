// اسلایدر تخفیف‌ها در گوشی: بدون اسکرول، فقط با transform
// هر ۳ ثانیه به کارت بعدی می‌رود، با کشیدن انگشت هم قابل جابه‌جایی است
// و وقتی بخش دیده نمی‌شود کاری انجام نمی‌دهد.
const AUTOPLAY_MS = 3000;
const SWIPE_MIN_PX = 40;
const mobileQuery = window.matchMedia("(max-width: 768px)");

export function initPromoSlider(root) {
  const grid = root.querySelector(".promo-grid");
  if (!grid) return;

  const cards = [...grid.children];
  if (cards.length < 2) return;

  let index = 0;
  let timer = null;
  let inView = false;

  // فاصله هر کارت تا کارت بعدی (عرض کارت + فاصله بین آن‌ها)
  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    return cards[0].getBoundingClientRect().width + gap;
  };

  // همه کارت‌ها با هم جابه‌جا می‌شوند؛ مثل یک ردیف متحرک، بدون scroll
  function render() {
    index = (index + cards.length) % cards.length;

    if (!mobileQuery.matches) {
      cards.forEach((card) => (card.style.transform = ""));
      return;
    }

    const offset = index * stepSize();
    cards.forEach((card) => {
      card.style.transform = `translateX(${offset}px)`;
    });
  }

  // آیا کل بخش تخفیف‌ها روی صفحه دیده می‌شود؟
  const viewObserver = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
    },
    { threshold: 0.5 }
  );
  viewObserver.observe(root);

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };

  function tick() {
    // اگر صفحه عوض شده باشد، تایمر متوقف می‌شود
    if (!root.isConnected) return stop();
    // اگر بخش دیده نمی‌شود، هیچ تغییری ایجاد نشود
    if (!inView || !mobileQuery.matches) return;

    index += 1;
    render();
  }

  const start = () => {
    stop();
    if (!mobileQuery.matches) return;
    timer = setInterval(tick, AUTOPLAY_MS);
  };

  // کشیدن انگشت به چپ یا راست برای جابه‌جایی دستی
  let startX = 0;
  grid.addEventListener(
    "touchstart",
    (event) => {
      stop();
      startX = event.touches[0].clientX;
    },
    { passive: true }
  );

  grid.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) >= SWIPE_MIN_PX) {
      index += dx < 0 ? 1 : -1;
      render();
    }
    start();
  });

  window.addEventListener("resize", render);
  mobileQuery.addEventListener("change", () => {
    render();
    start();
  });

  render();
  start();
}