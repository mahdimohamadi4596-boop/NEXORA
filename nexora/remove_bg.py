from pathlib import Path
import shutil

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent
IMAGES_DIR = ROOT / "assets" / "images" / "products"
BACKUP_DIR = ROOT / "_backup_images"

# هر کانال RGB که از این مقدار بالاتر باشد، سفید حساب می‌شود
WHITE_THRESHOLD = 235
# اگر اختلاف بیشترین و کمترین کانال از این عدد کمتر باشد، رنگ خنثی است
MAX_COLOR_SPREAD = 25


def find_background(rgb):
    channel_min = rgb.min(axis=2)
    channel_max = rgb.max(axis=2)
    near_white = (channel_min >= WHITE_THRESHOLD) & (
        (channel_max - channel_min) <= MAX_COLOR_SPREAD
    )

    # هر بخش سفید که به لبه تصویر وصل است، پس‌زمینه حساب می‌شود
    labels, _ = ndimage.label(near_white)
    edges = np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]])
    edge_labels = [label for label in np.unique(edges) if label != 0]

    return np.isin(labels, edge_labels)


def remove_background(image):
    rgba = image.convert("RGBA")
    rgb = np.array(rgba)[:, :, :3]

    background = find_background(rgb)

    alpha = np.where(background, 0, 255).astype(np.uint8)
    # کمی نرم کردن لبه‌ها تا برش تیز دیده نشود
    alpha_image = Image.fromarray(alpha, mode="L").filter(ImageFilter.GaussianBlur(0.8))
    rgba.putalpha(alpha_image)

    return rgba, background.mean() * 100


def process_file(path):
    backup_path = BACKUP_DIR / path.relative_to(ROOT)
    backup_path.parent.mkdir(parents=True, exist_ok=True)
    if not backup_path.exists():
        shutil.copy2(path, backup_path)

    image = Image.open(path)
    result, percent = remove_background(image)
    result.save(path, "WEBP", quality=92)
    return percent


def main():
    files = sorted(IMAGES_DIR.rglob("*.webp"))
    if not files:
        print("هیچ فایل webp در پوشه محصولات پیدا نشد.")
        return

    for path in files:
        try:
            percent = process_file(path)
            print(f"{path.name}: {percent:.1f}% پس‌زمینه حذف شد")
        except Exception as error:
            print(f"{path.name}: خطا - {error}")


if __name__ == "__main__":
    main()