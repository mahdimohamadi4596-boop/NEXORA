from pathlib import Path
import shutil

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent
IMAGES_DIR = ROOT / "assets" / "images" / "account"
BACKUP_DIR = ROOT / "_backup_images" / "account"
EXTENSIONS = {".webp", ".png"}

# هر کانال RGB که از این مقدار بالاتر باشد، روشن حساب می‌شود
WHITE_THRESHOLD = 235
# اگر اختلاف بیشترین و کمترین کانال از این عدد کمتر باشد، رنگ خنثی است
MAX_COLOR_SPREAD = 25


def background_mask(rgb):
    channel_min = rgb.min(axis=2)
    channel_max = rgb.max(axis=2)
    light = (channel_min >= WHITE_THRESHOLD) & (
        (channel_max - channel_min) <= MAX_COLOR_SPREAD
    )

    # فقط بخش‌های روشنی که به لبه تصویر متصل‌اند پس‌زمینه حساب می‌شوند
    labels, _ = ndimage.label(light)
    edges = np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]])
    edge_labels = [label for label in np.unique(edges) if label != 0]

    return np.isin(labels, edge_labels)


def process(path):
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    backup = BACKUP_DIR / path.name
    if not backup.exists():
        shutil.copy2(path, backup)

    image = Image.open(path).convert("RGBA")
    rgba = np.array(image)

    mask = background_mask(rgba[:, :, :3])

    alpha = rgba[:, :, 3].copy()
    alpha[mask] = 0

    # نرم کردن لبه‌ها تا برش تیز دیده نشود
    image.putalpha(Image.fromarray(alpha, mode="L").filter(ImageFilter.GaussianBlur(0.8)))

    if path.suffix.lower() == ".webp":
        image.save(path, "WEBP", quality=92)
    else:
        image.save(path, "PNG")

    return mask.mean() * 100


def main():
    if not IMAGES_DIR.exists():
        print(f"پوشه پیدا نشد: {IMAGES_DIR}")
        return

    files = sorted(p for p in IMAGES_DIR.iterdir() if p.suffix.lower() in EXTENSIONS)
    if not files:
        print("هیچ فایل webp یا png در پوشه account پیدا نشد.")
        return

    for path in files:
        try:
            percent = process(path)
            print(f"{path.name}: {percent:.1f}% پس‌زمینه حذف شد")
        except Exception as error:
            print(f"{path.name}: خطا - {error}")


if __name__ == "__main__":
    main()