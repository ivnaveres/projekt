
const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Crni Kaput Noir',  price: 249, img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600' },
  { id: 'p2', name: 'Zlatna Vaza Lux',  price: 349, img: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=600' },
  { id: 'p3', name: 'Svilena Haljina',  price: 349, img: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600' },
  { id: 'p4', name: 'Crna Jakna',       price: 199, img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600' },
  { id: 'p5', name: 'Večernja Torba',   price: 189, img: 'https://images.unsplash.com/photo-1578500351865-d6c3706f46bc?w=600' },
  { id: 'p6', name: 'Elegantna Bluza',  price: 129, img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600' },
];

// ---------- LocalStorage helpers ----------
function getProducts() {
  const raw = localStorage.getItem('ne_products');
  if (!raw) {
    // First time — seed with defaults
    localStorage.setItem('ne_products', JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  return JSON.parse(raw);
}

function saveProducts(products) {
  localStorage.setItem('ne_products', JSON.stringify(products));
}

function getCart() {
  const raw = localStorage.getItem('ne_cart');
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem('ne_cart', JSON.stringify(cart));
}

// ---------- Cart count badge (all pages) ----------
function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById('cartCount');
  if (badge) {
    badge.textContent = total;
    badge.style.display = total > 0 ? 'flex' : 'none';
  }
}

// ---------- Render a single product card ----------
function createProductCard(product) {
  const div = document.createElement('div');
  div.className = 'card shop-card';
  div.dataset.id = product.id;
  div.innerHTML = `
    <img src="${product.img || 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600'}" alt="${product.name}" onerror="this.src='https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600'">
    <div class="card-body">
      <h3>${product.name}</h3>
      <div class="price">${product.price.toLocaleString('hr-HR', {minimumFractionDigits:2})} €</div>
      <button class="btn-add" onclick="addToCart('${product.id}', this)">Dodaj u košaricu</button>
      <button class="btn-delete" onclick="deleteProduct('${product.id}')">✕ Ukloni iz ponude</button>
    </div>
  `;
  return div;
}

// ---------- Render shop grid ----------
function renderShop() {
  const grid = document.getElementById('shopGrid');
  if (!grid) return;
  const products = getProducts();
  grid.innerHTML = '';
  if (products.length === 0) {
    grid.innerHTML = '<p style="color:var(--muted); text-align:center; grid-column:1/-1; padding:40px 0;">Nema proizvoda. Dodajte ih putem Admin panela.</p>';
    return;
  }
  products.forEach(p => grid.appendChild(createProductCard(p)));
}

// ---------- Add product (Admin panel) ----------
function initAdminPanel() {
  const btn = document.getElementById('addProductBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const nameEl  = document.getElementById('productName');
    const priceEl = document.getElementById('productPrice');
    const imgEl   = document.getElementById('productImage');

    const name  = nameEl.value.trim();
    const price = parseFloat(priceEl.value);
    const img   = imgEl.value.trim();

    if (!name) { alert('Unesite naziv proizvoda!'); nameEl.focus(); return; }
    if (!price || price <= 0) { alert('Unesite ispravnu cijenu!'); priceEl.focus(); return; }

    const products = getProducts();
    const newProduct = {
      id: 'p' + Date.now(),
      name,
      price,
      img: img || 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600'
    };
    products.push(newProduct);
    saveProducts(products);
    renderShop();

    // Reset form
    nameEl.value = '';
    priceEl.value = '';
    imgEl.value = '';

    // Animate new card
    setTimeout(() => {
      const newCard = document.querySelector(`[data-id="${newProduct.id}"]`);
      if (newCard) {
        newCard.style.opacity = '0';
        newCard.style.transform = 'translateY(20px)';
        setTimeout(() => {
          newCard.style.transition = 'all 0.5s ease';
          newCard.style.opacity = '1';
          newCard.style.transform = 'translateY(0)';
          newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      }
    }, 50);
  });
}

// ---------- Delete product ----------
function deleteProduct(id) {
  if (!confirm('Ukloniti ovaj proizvod iz ponude?')) return;
  let products = getProducts();
  products = products.filter(p => p.id !== id);
  saveProducts(products);

  // Also remove from cart
  let cart = getCart();
  cart = cart.filter(item => item.id !== id);
  saveCart(cart);
  updateCartBadge();

  renderShop();
}

// ---------- Add to cart ----------
function addToCart(id, btn) {
  const products = getProducts();
  const product  = products.find(p => p.id === id);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, qty: 1 });
  }
  saveCart(cart);
  updateCartBadge();

  // Button feedback
  const original = btn.textContent;
  btn.textContent = '✓ Dodano';
  btn.style.background = '#4a7c4e';
  btn.style.color = '#fff';
  setTimeout(() => {
    btn.textContent = original;
    btn.style.background = '';
    btn.style.color = '';
  }, 1500);
}

// ---------- Render cart page ----------
function renderCart() {
  const container = document.getElementById('cartContent');
  const totalBox  = document.getElementById('cartTotalBox');
  if (!container) return;

  const cart = getCart();
  container.innerHTML = '';

  if (cart.length === 0) {
    container.innerHTML = '<p style="color:var(--muted); text-align:center; padding:60px 0; font-size:16px; letter-spacing:2px;">KOŠARICA JE PRAZNA</p>';
    if (totalBox) totalBox.style.display = 'none';
    return;
  }

  if (totalBox) totalBox.style.display = 'block';

  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <img class="cart-row-img" src="${item.img}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=300'">
      <div class="cart-row-info">
        <div class="cart-row-name">${item.name}</div>
        <div class="cart-row-price">${item.price.toLocaleString('hr-HR', {minimumFractionDigits:2})} €</div>
      </div>
      <div class="cart-row-qty">
        <button onclick="changeQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty('${item.id}', 1)">+</button>
      </div>
      <div class="cart-row-subtotal">${(item.price * item.qty).toLocaleString('hr-HR', {minimumFractionDigits:2})} €</div>
      <button class="cart-row-remove" onclick="removeFromCart('${item.id}')" title="Ukloni">✕</button>
    `;
    container.appendChild(row);
  });

  const totalEl = document.getElementById('cartTotal');
  if (totalEl) totalEl.textContent = total.toLocaleString('hr-HR', {minimumFractionDigits:2}) + ' €';
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart(cart);
  updateCartBadge();
  renderCart();
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(i => i.id !== id);
  saveCart(cart);
  updateCartBadge();
  renderCart();
}

function clearCart() {
  if (!confirm('Isprazniti cijelu košaricu?')) return;
  saveCart([]);
  updateCartBadge();
  renderCart();
}

// ============================================================
//  INIT on DOMContentLoaded
// ============================================================
document.addEventListener('DOMContentLoaded', function () {

  // Hamburger menu
  const hamburger = document.querySelector('.hamburger');
  const nav = document.querySelector('.nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('active');
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        nav.classList.remove('open');
      });
    });
  }

  // Slider dots (index page)
  const dots = document.querySelectorAll('.slider-dots span');
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      dots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  // Cart badge on every page
  updateCartBadge();

  // Shop page
  if (document.getElementById('shopGrid')) {
    renderShop();
    initAdminPanel();
  }

  // Cart page
  if (document.getElementById('cartContent')) {
    renderCart();
  }
});

// Reveal on scroll
const revealOnScroll = () => {
  document.querySelectorAll('.section, .card, .about').forEach(el => {
    const elementTop = el.getBoundingClientRect().top;
    if (elementTop < window.innerHeight - 150) {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }
  });
};

document.querySelectorAll('.section, .card, .about').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'all 0.8s ease-out';
});

window.addEventListener('scroll', revealOnScroll);
