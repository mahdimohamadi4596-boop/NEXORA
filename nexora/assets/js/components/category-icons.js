
// آیکون‌های SVG خطی و مینیمال برای دسته‌بندی‌ها
// با stroke از currentColor استفاده می‌کنند تا رنگ آن‌ها از CSS تعیین شود.

const ICONS = {
  mouse: `<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v4"/>`,
  keyboard: `<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>`,
  mousepad: `<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="15" cy="12" r="2"/>`,
  headphone: `<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>`,
  handsfree: `<path d="M7 3h10v7a5 5 0 0 1-10 0z"/><path d="M12 15v4a3 3 0 0 1-3 3"/>`,
  speaker: `<rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1"/>`,
  "wifi-dongle": `<path d="M2 9a14 14 0 0 1 20 0M5 12.5a9 9 0 0 1 14 0M8.5 16a4 4 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>`,
  "bluetooth-dongle": `<path d="M7 7l10 10-5 4V3l5 4L7 17"/>`,
  other: `<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>`,
};

export function categoryIcon(slug) {
  const body = ICONS[slug] ?? ICONS.other;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}