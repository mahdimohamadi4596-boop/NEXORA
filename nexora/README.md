# NEXORA

فروشگاه نمایشی لوازم جانبی کامپیوتر.

## اجرای پروژه

فایل‌های پروژه باید از طریق سرور محلی اجرا شوند، چون `products.json` با `fetch` خوانده می‌شود.

در PowerShell و داخل پوشه `nexora` اجرا کنید:

```powershell
python -m http.server 8000
```

سپس در مرورگر باز کنید:

http://localhost:8000
--
cd D:\Python\Ai-NEXORA\nexora\backend
uvicorn app.main:app --reload --port 8001
--
cd D:\Python\Ai-NEXORA\nexora
python -m http.server 8000


## ساختار

- `index.html` شل اصلی
- `assets/css/` استایل‌ها
- `assets/js/` منطق برنامه (ماژولار)
- `assets/images/products/` تصاویر محصولات
- `data/products.json` داده‌های محصولات