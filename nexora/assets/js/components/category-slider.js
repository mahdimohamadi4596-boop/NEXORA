// اسلایدر دسته‌ها: جابه‌جایی خودکار هر ۳ ثانیه، فلش‌ها (دسکتاپ) و کشیدن با انگشت (گوشی)
const AUTOPLAY_MS = 3000;

export function initCategorySlider(root) {
  const viewport = root.querySelector(".category-viewport");
  const track = root.querySelector(".category-track");
  const prev = root.querySelector(".slider-prev");
  const next = root.querySelector(".slider-next");
  const items = [...track.children];

  let index = 0;
  let timer = null;
  let startX = 0;
  let dragDx = 0;
  let dragging = false;

  const visibleCount = () =>
    parseInt(getComputedStyle(viewport).getPropertyValue("--visible"), 10) || 4;

  const maxIndex = () => Math.max(0, items.length - visibleCount());

  // فاصله هر آیتم تا آیتم بعدی: عرض آیتم + فاصله بین آیتم‌ها
  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return items[0].getBoundingClientRect().width + gap;
  };

  // offset مقدار کشیدن انگشت است؛ هنگام کشیدن انیمیشن خاموش می‌شود تا با انگشت همراه شود
  function place(offset = 0, animate = true) {
    track.style.transition = animate ? "" : "none";
    track.style.transform = `translateX(${index * stepSize() - offset}px)`;
  }

  function render() {
    index = Math.min(Math.max(index, 0), maxIndex());
    place();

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

  // کشیدن با انگشت: کارت‌ها همراه انگشت حرکت می‌کنند و بعد از رها کردن به نزدیک‌ترین کارت می‌روند
  viewport.addEventListener(
    "touchstart",
    (event) => {
      stop();
      dragging = true;
      startX = event.touches[0].clientX;
      dragDx = 0;
    },
    { passive: true }
  );

  viewport.addEventListener(
    "touchmove",
    (event) => {
      if (!dragging) return;
      dragDx = event.touches[0].clientX - startX;
      place(dragDx, false);
    },
    { passive: true }
  );

  viewport.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;

    // فاصله کشیده شده به تعداد کارت تبدیل می‌شود و به نزدیک‌ترین کارت می‌رود
    index = Math.round(index - dragDx / stepSize());

    dragDx = 0;
    render();
    start();
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  window.addEventListener("resize", render);

  render();
  start();
}