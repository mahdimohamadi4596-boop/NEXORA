const productsContainer = document.getElementById("products");
const statusText = document.getElementById("status");

const priceFormatter = new Intl.NumberFormat("fa-IR");

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageBox = document.createElement("div");
  imageBox.className = "product-image";
  if (product.image_url) {
    const img = document.createElement("img");
    img.src = product.image_url;
    img.alt = product.name;
    imageBox.appendChild(img);
  } else {
    imageBox.textContent = "بدون تصویر";
  }

  const name = document.createElement("h2");
  name.textContent = product.name;

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${priceFormatter.format(product.price)} تومان`;

  const stock = document.createElement("p");
  if (product.stock > 0) {
    stock.className = "in-stock";
    stock.textContent = `موجود (${product.stock} عدد)`;
  } else {
    stock.className = "out-of-stock";
    stock.textContent = "ناموجود";
  }

  card.append(imageBox, name, description, price, stock);
  return card;
}

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const products = await response.json();
    products.forEach((product) => {
      productsContainer.appendChild(createProductCard(product));
    });
    statusText.remove();
  } catch (error) {
    statusText.textContent = "خطا در بارگذاری محصولات. لطفاً دوباره تلاش کنید.";
    console.error(error);
  }
}

loadProducts();