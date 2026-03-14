// State
let cart = [];
let currentFilter = 'All';
let currentSort = 'featured';
let displayedProducts = 12;
let filteredProducts = [...PRODUCTS];

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  setupHeader();
  setupSearch();
  setupMobileNav();
});

// ---- HEADER SCROLL ----
function setupHeader() {
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ---- SEARCH ----
function setupSearch() {
  const btn = document.getElementById('searchBtn');
  const bar = document.getElementById('searchBar');
  const close = document.getElementById('searchClose');
  const input = document.getElementById('searchInput');

  btn.addEventListener('click', () => {
    bar.classList.add('active');
    input.focus();
  });
  close.addEventListener('click', () => bar.classList.remove('active'));
  input.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    if (q.length > 1) {
      filteredProducts = PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
      renderProducts();
    } else if (q.length === 0) {
      applyFilter(currentFilter);
    }
  });
}

// ---- MOBILE NAV ----
function setupMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const overlay = document.getElementById('mobileNavOverlay');
  const close = document.getElementById('mobileNavClose');

  hamburger.addEventListener('click', () => overlay.classList.add('active'));
  close.addEventListener('click', () => overlay.classList.remove('active'));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('active');
  });
  overlay.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => overlay.classList.remove('active'));
  });
}

// ---- FILTER & SORT ----
function setFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  displayedProducts = 12;
  applyFilter(filter);
  document.getElementById('new').scrollIntoView({ behavior: 'smooth' });
}

function filterCategory(cat) {
  currentFilter = cat;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  applyFilter(cat);
  document.getElementById('new').scrollIntoView({ behavior: 'smooth' });
}

function filterBrand(brand) {
  filteredProducts = PRODUCTS.filter(p => p.brand === brand);
  applySort(currentSort);
  renderProducts();
  document.getElementById('new').scrollIntoView({ behavior: 'smooth' });
}

function applyFilter(filter) {
  if (filter === 'All') filteredProducts = [...PRODUCTS];
  else if (filter === 'Women') filteredProducts = PRODUCTS.filter(p => p.gender === 'Women');
  else if (filter === 'Men') filteredProducts = PRODUCTS.filter(p => p.gender === 'Men');
  else if (filter === 'Sale') filteredProducts = PRODUCTS.filter(p => p.isSale);
  else filteredProducts = PRODUCTS.filter(p => p.category === filter);
  applySort(currentSort);
  renderProducts();
}

function sortProducts(val) {
  currentSort = val;
  applySort(val);
  renderProducts();
}

function applySort(val) {
  if (val === 'price-asc') filteredProducts.sort((a, b) => a.price - b.price);
  else if (val === 'price-desc') filteredProducts.sort((a, b) => b.price - a.price);
  else if (val === 'newest') filteredProducts.sort((a, b) => b.isNew - a.isNew);
  else if (val === 'rating') filteredProducts.sort((a, b) => b.rating - a.rating);
}

function loadMore() {
  displayedProducts += 8;
  renderProducts();
}

// ---- RENDER PRODUCTS ----
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('productCount');
  const shown = filteredProducts.slice(0, displayedProducts);

  countEl.textContent = `Showing ${shown.length} of ${filteredProducts.length} products`;

  grid.innerHTML = shown.map((p, i) => {
    const discount = p.originalPrice
      ? Math.round((1 - p.price / p.originalPrice) * 100)
      : null;
    const stars = renderStars(p.rating);
    const colorDots = p.colors.slice(0, 4).map(c =>
      `<span class="color-dot" style="background:${c}"></span>`
    ).join('');

    return `
    <div class="product-card" style="animation-delay:${i * 0.05}s" onclick="openModal(${p.id})">
      <div class="product-img">
        <div class="product-emoji-wrap">
          <span class="product-emoji">${p.emoji}</span>
        </div>
        ${p.tag ? `<span class="product-tag ${p.isSale ? 'tag-sale' : 'tag-new'}">${p.tag}</span>` : ''}
        <div class="product-actions">
          <button class="action-btn" onclick="wishlist(event,${p.id})" title="Add to wishlist">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          <button class="action-btn quick-add" onclick="addToCart(event,${p.id})" title="Add to cart">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
      </div>
      <div class="product-info">
        <p class="product-brand">${p.brand}</p>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">
          ${stars} <span class="review-count">(${p.reviews})</span>
        </div>
        <div class="product-colors">${colorDots}</div>
        <div class="product-price-row">
          <span class="product-price">R${p.price.toLocaleString()}</span>
          ${p.originalPrice ? `<span class="product-original">R${p.originalPrice.toLocaleString()}</span>` : ''}
          ${discount ? `<span class="product-discount">-${discount}%</span>` : ''}
        </div>
        <div class="product-sizes">
          ${p.sizes.slice(0, 4).map(s => `<span class="size-chip">${s}</span>`).join('')}
          ${p.sizes.length > 4 ? `<span class="size-chip more">+${p.sizes.length-4}</span>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderStars(rating) {
  return Array.from({length: 5}, (_, i) => {
    if (i < Math.floor(rating)) return `<svg class="star filled" width="12" height="12" viewBox="0 0 24 24"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="currentColor"/></svg>`;
    if (i < rating) return `<svg class="star half" width="12" height="12" viewBox="0 0 24 24"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="currentColor" clip-path="inset(0 50% 0 0)"/></svg>`;
    return `<svg class="star" width="12" height="12" viewBox="0 0 24 24"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
  }).join('');
}

// ---- CART ----
function addToCart(e, id) {
  if (e) e.stopPropagation();
  const product = PRODUCTS.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCart();
  showToast(`${product.name} added to cart 🛒`);
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateCart();
}

function updateQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else updateCart();
  }
}

function updateCart() {
  const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const count = cart.reduce((sum, c) => sum + c.qty, 0);

  document.getElementById('cartBadge').textContent = count;
  document.getElementById('cartBadge').style.display = count > 0 ? 'flex' : 'none';
  document.getElementById('cartItemCount').textContent = `(${count})`;
  document.getElementById('cartTotal').textContent = `R${total.toLocaleString()}`;

  const cartItemsEl = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <p>Your cart is empty</p>
        <button class="btn-primary" onclick="toggleCart()">Start Shopping</button>
      </div>`;
    cartFooter.style.display = 'none';
  } else {
    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-emoji">${item.emoji}</div>
        <div class="cart-item-info">
          <p class="cart-item-brand">${item.brand}</p>
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">R${item.price.toLocaleString()}</p>
        </div>
        <div class="cart-item-controls">
          <button onclick="updateQty(${item.id},-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="updateQty(${item.id},1)">+</button>
          <button class="remove-btn" onclick="removeFromCart(${item.id})">✕</button>
        </div>
      </div>`).join('');
    cartFooter.style.display = 'block';
  }
}

function toggleCart() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  drawer.classList.toggle('open');
  overlay.classList.toggle('active');
  document.body.classList.toggle('no-scroll');
}

document.getElementById('cartBtn').addEventListener('click', toggleCart);

// ---- WISHLIST ----
function wishlist(e, id) {
  e.stopPropagation();
  const p = PRODUCTS.find(p => p.id === id);
  showToast(`${p.name} added to wishlist ❤️`);
}

// ---- PRODUCT MODAL ----
function openModal(id) {
  const p = PRODUCTS.find(p => p.id === id);
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : null;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-img">
      <span class="modal-emoji">${p.emoji}</span>
      ${p.tag ? `<span class="product-tag ${p.isSale ? 'tag-sale' : 'tag-new'}">${p.tag}</span>` : ''}
    </div>
    <div class="modal-details">
      <p class="modal-brand">${p.brand}</p>
      <h2 class="modal-name">${p.name}</h2>
      <div class="modal-rating">${renderStars(p.rating)} <span>(${p.reviews} reviews)</span></div>
      <div class="modal-price-row">
        <span class="product-price large">R${p.price.toLocaleString()}</span>
        ${p.originalPrice ? `<span class="product-original">R${p.originalPrice.toLocaleString()}</span>` : ''}
        ${discount ? `<span class="product-discount">-${discount}%</span>` : ''}
      </div>
      <p class="modal-desc">${p.description}</p>
      <div class="modal-section">
        <p class="modal-label">Select Colour</p>
        <div class="modal-colors">
          ${p.colors.map((c, i) => `<button class="color-btn ${i===0?'active':''}" style="background:${c}" onclick="selectColor(this)"></button>`).join('')}
        </div>
      </div>
      <div class="modal-section">
        <p class="modal-label">Select Size</p>
        <div class="modal-sizes">
          ${p.sizes.map((s, i) => `<button class="size-btn ${i===0?'active':''}" onclick="selectSize(this)">${s}</button>`).join('')}
        </div>
      </div>
      <div class="modal-btns">
        <button class="btn-primary modal-cart-btn" onclick="addToCart(null,${p.id}); closeModal();">Add to Cart</button>
        <button class="btn-outline" onclick="wishlist(event,${p.id})">♡ Wishlist</button>
      </div>
      <div class="modal-meta">
        <span>🚚 Free delivery over R500</span>
        <span>↩️ 30-day returns</span>
        <span>🇿🇦 SA Brand</span>
      </div>
    </div>`;

  document.getElementById('productModal').classList.add('open');
  document.getElementById('modalOverlay').classList.add('active');
  document.body.classList.add('no-scroll');
}

function closeModal() {
  document.getElementById('productModal').classList.remove('open');
  document.getElementById('modalOverlay').classList.remove('active');
  document.body.classList.remove('no-scroll');
}

function selectColor(btn) {
  btn.closest('.modal-colors').querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function selectSize(btn) {
  btn.closest('.modal-sizes').querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ---- TOAST ----
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ---- NEWSLETTER ----
function subscribeNewsletter(e) {
  e.preventDefault();
  showToast('🎉 Welcome to the UbuntuFit family!');
  e.target.reset();
}
