// منطق اسلایدر دسته‌ها با جابه‌جایی خودکار هر ۳ ثانیه
const AUTOPLAY_MS = 3000;

export function initCategorySlider(root) {
  const viewport = root.querySelector(".category-viewport");
  const track = root.querySelector(".category-track");
  const prev = root.querySelector(".slider-prev");
  const next = root.querySelector(".slider-next");
  const items = [...track.children];

  let index = 0;
  let timer = null;

  const visibleCount = () =>
    parseInt(getComputedStyle(viewport).getPropertyValue("--visible"), 10) || 4;

  const maxIndex = () => Math.max(0, items.length - visibleCount());

  // فاصله هر آیتم تا آیتم بعدی: عرض آیتم + فاصله بین آیتم‌ها
  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return items[0].getBoundingClientRect().width + gap;
  };

  function render() {
    index = Math.min(Math.max(index, 0), maxIndex());
    track.style.transform = `translateX(${index * stepSize()}px)`;

    root.classList.toggle("is-static", items.length <= visibleCount());
    prev.disabled = index === 0;
    next.disabled = index >= maxIndex();
  }

  function tick() {
    // اگر صفحه عوض شده باشد، تایمر متوقف می‌شود
    if (!root.isConnected) return stop();
    index = index >= maxIndex() ? 0 : index + 1;
    render();
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    if (root.classList.contains("is-static")) return;
    timer = setInterval(tick, AUTOPLAY_MS);
  }

  prev.addEventListener("click", () => {
    index -= 1;
    render();
    start();
  });

  next.addEventListener("click", () => {
    index += 1;
    render();
    start();
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  window.addEventListener("resize", render);

  render();
  start();
}