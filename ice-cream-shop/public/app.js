const productsEl = document.getElementById('products');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const statusEl = document.getElementById('order-status');
const submitBtn = document.getElementById('submit-order');

const cart = new Map(); // productId -> { product, quantity }

async function loadProducts() {
  const res = await fetch('/api/products');
  const products = await res.json();
  renderProducts(products);
}

function renderProducts(products) {
  productsEl.innerHTML = '';
  for (const product of products) {
    const card = document.createElement('article');
    card.className = 'card';

    const thumb = document.createElement('img');
    thumb.className = 'thumb';
    thumb.src = `/images/${product.image}`;
    thumb.alt = product.name;
    thumb.loading = 'lazy';

    const body = document.createElement('div');
    body.className = 'body';

    const title = document.createElement('h3');
    title.textContent = product.name;

    const category = document.createElement('span');
    category.className = 'category';
    category.textContent = product.category;

    const price = document.createElement('span');
    price.className = 'price';
    price.textContent = `${product.price} ₪`;

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = product.inStock ? 'הוספה להזמנה' : 'אזל מהמלאי';
    button.disabled = !product.inStock;
    button.addEventListener('click', () => addToCart(product));

    body.append(title, category, price, button);
    card.append(thumb, body);
    productsEl.append(card);
  }
}

function addToCart(product) {
  const existing = cart.get(product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.set(product.id, { product, quantity: 1 });
  }
  renderCart();
}

function renderCart() {
  cartItemsEl.innerHTML = '';
  let total = 0;

  for (const { product, quantity } of cart.values()) {
    const li = document.createElement('li');
    li.textContent = `${product.name} × ${quantity} — ${product.price * quantity} ₪`;
    cartItemsEl.append(li);
    total += product.price * quantity;
  }

  cartTotalEl.textContent = String(total);
}

submitBtn.addEventListener('click', async () => {
  if (cart.size === 0) {
    statusEl.textContent = 'טקסט לדוגמה';
    return;
  }

  const items = [...cart.values()].map(({ product, quantity }) => ({
    productId: product.id,
    quantity,
  }));

  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });

  if (!res.ok) {
    statusEl.textContent = 'טקסט לדוגמה';
    return;
  }

  const order = await res.json();
  statusEl.textContent = `הזמנה ${order.id.slice(0, 8)} — סה״כ ${order.total} ₪`;
  cart.clear();
  renderCart();
});

loadProducts();
renderCart();
