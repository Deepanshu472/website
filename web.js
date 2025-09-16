// ===== Sample product data =====
const PRODUCTS = [
  { id: 1, name: "Classic Watch", price: 2499, img: "https://via.placeholder.com/400x300?text=Watch", desc: "Elegant wrist watch, stainless steel." },
  { id: 2, name: "Leather Wallet", price: 799, img: "https://via.placeholder.com/400x300?text=Wallet", desc: "Handcrafted genuine leather wallet." },
  { id: 3, name: "Wireless Headphones", price: 3499, img: "https://via.placeholder.com/400x300?text=Headphones", desc: "Noise-cancelling wireless headphones." },
  { id: 4, name: "Sneakers", price: 1999, img: "https://via.placeholder.com/400x300?text=Sneakers", desc: "Comfortable daily sneakers." },
  { id: 5, name: "Sunglasses", price: 999, img: "https://via.placeholder.com/400x300?text=Sunglasses", desc: "Polarized UV protection." },
  { id: 6, name: "Backpack", price: 1599, img: "https://via.placeholder.com/400x300?text=Backpack", desc: "Water resistant travel backpack." }
];

// ===== Utilities =====
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '{}');
  } catch(e) {
    return {};
  }
}
function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const cart = getCart();
  const count = Object.values(cart).reduce((s,n)=>s+n,0);
  document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
}

// ===== Render product card =====
function createCard(product){
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <img src="${product.img}" alt="${product.name}">
    <h4>${product.name}</h4>
    <div class="muted">${product.desc}</div>
    <div class="price">₹${product.price.toFixed(2)}</div>
    <div class="card-actions">
      <a class="cta btn-view" href="product.html?id=${product.id}">View Details</a>
      <button class="small-btn btn-add" data-id="${product.id}">Add to Cart</button>
    </div>
  `;
  return div;
}

// ===== Add to cart =====
function addToCart(id, qty=1) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + qty;
  saveCart(cart);
  alert('Added to cart');
}

// ===== Render featured on home =====
function renderFeatured(){
  const container = document.getElementById('featured');
  if(!container) return;
  // show first 6
  PRODUCTS.slice(0,6).forEach(p => container.appendChild(createCard(p)));
  container.querySelectorAll('.btn-add').forEach(btn=>{
    btn.addEventListener('click', e=>{
      addToCart(+btn.dataset.id);
    });
  });
}

// ===== Render product listing with search & sort =====
function renderProductsPage(){
  const el = document.getElementById('products');
  if(!el) return;
  const searchInput = document.getElementById('search');
  const sortSelect = document.getElementById('sort');

  function renderList(){
    let list = PRODUCTS.slice();
    const q = searchInput.value.trim().toLowerCase();
    if(q) list = list.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
    const sort = sortSelect.value;
    if(sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
    if(sort === 'price-desc') list.sort((a,b)=>b.price-a.price);

    el.innerHTML = '';
    list.forEach(p => {
      const card = createCard(p);
      el.appendChild(card);
    });
    el.querySelectorAll('.btn-add').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        addToCart(+btn.dataset.id);
      });
    });
  }

  searchInput?.addEventListener('input', renderList);
  sortSelect?.addEventListener('change', renderList);
  renderList();
}

// ===== Render product details page =====
function renderProductDetails(){
  const container = document.getElementById('product-details');
  if(!container) return;
  const params = new URLSearchParams(location.search);
  const id = Number(params.get('id'));
  const prod = PRODUCTS.find(p=>p.id===id);
  if(!prod){
    container.innerHTML = '<p>Product not found.</p>';
    return;
  }
  container.innerHTML = `
    <img src="${prod.img}" alt="${prod.name}">
    <div class="meta">
      <h2>${prod.name}</h2>
      <p class="muted">${prod.desc}</p>
      <p class="price">₹${prod.price.toFixed(2)}</p>
      <div style="margin-top:1rem">
        <button id="add-now" class="cta">Add to Cart</button>
        <a href="products.html" class="small-btn" style="margin-left:0.5rem">Back to Products</a>
      </div>
    </div>
  `;
  document.getElementById('add-now').addEventListener('click', ()=> addToCart(prod.id));
  // recommendations: pick other products
  const rec = document.getElementById('recommendations');
  if(rec){
    rec.innerHTML = '';
    PRODUCTS.filter(p=>p.id!==prod.id).slice(0,4).forEach(p=>rec.appendChild(createCard(p)));
    rec.querySelectorAll('.btn-add').forEach(btn=>btn.addEventListener('click', ()=>addToCart(+btn.dataset.id)));
  }
}

// ===== Cart page rendering =====
function renderCartPage(){
  const listEl = document.getElementById('cart-list');
  if(!listEl) return;
  const cart = getCart();
  listEl.innerHTML = '';
  if(Object.keys(cart).length === 0){
    listEl.innerHTML = '<p>Your cart is empty. <a href="products.html">Browse products</a></p>';
    document.getElementById('cart-total').textContent = '0.00';
    return;
  }

  let total = 0;
  Object.entries(cart).forEach(([id, qty])=>{
    const p = PRODUCTS.find(x=>x.id===+id);
    if(!p) return;
    const item = document.createElement('div');
    item.className = 'cart-item';
    item.innerHTML = `
      <img src="${p.img}" alt="${p.name}" style="width:90px;height:70px;object-fit:cover;border-radius:6px">
      <div style="flex:1">
        <div><strong>${p.name}</strong></div>
        <div class="muted">₹${p.price.toFixed(2)} each</div>
      </div>
      <div>
        <input class="qty" type="number" min="1" value="${qty}" data-id="${id}">
        <div style="text-align:right">
          <div>₹<span class="item-total">${(p.price * qty).toFixed(2)}</span></div>
          <button class="small-btn btn-remove" data-id="${id}">Remove</button>
        </div>
      </div>
    `;
    listEl.appendChild(item);
    total += p.price * qty;
  });

  document.getElementById('cart-total').textContent = total.toFixed(2);

  // events: qty change
  listEl.querySelectorAll('.qty').forEach(inp=>{
    inp.addEventListener('change', () => {
      const id = inp.dataset.id;
      let val = parseInt(inp.value) || 1;
      if(val < 1) val = 1;
      const p = PRODUCTS.find(x=>x.id===+id);
      const cart = getCart();
      cart[id] = val;
      saveCart(cart);
      // update item total & cart total
      inp.closest('.cart-item').querySelector('.item-total').textContent = (p.price * val).toFixed(2);
      const newTotal = Object.entries(cart).reduce((s,[k,q])=>{
        const prod = PRODUCTS.find(x=>x.id===+k);
        return s + (prod ? prod.price * q : 0);
      },0);
      document.getElementById('cart-total').textContent = newTotal.toFixed(2);
    });
  });

  listEl.querySelectorAll('.btn-remove').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = btn.dataset.id;
      const cart = getCart();
      delete cart[id];
      saveCart(cart);
      renderCartPage();
    });
  });

  // checkout button (no payment)
  document.getElementById('checkout-btn')?.addEventListener('click', ()=>{
    alert('Checkout placeholder — no payment implemented.');
  });
}

// ===== Contact form validation =====
function initContactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const subject = document.getElementById('c-subject').value.trim();
    const message = document.getElementById('c-message').value.trim();
    const msgEl = document.getElementById('contact-msg');

    if(name.length < 2){ msgEl.textContent = 'Please enter a valid name.'; return; }
    if(!/^\S+@\S+\.\S+$/.test(email)){ msgEl.textContent = 'Please enter a valid email.'; return; }
    if(subject.length < 3){ msgEl.textContent = 'Please enter subject.'; return; }
    if(message.length < 10){ msgEl.textContent = 'Message must be at least 10 characters.'; return; }

    msgEl.textContent = 'Thanks — your message was recorded (demo).';
    form.reset();
  });
}

// ===== Dark mode toggle =====
function initDarkToggle(){
  document.querySelectorAll('#dark-toggle').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.body.classList.toggle('dark');
      btn.textContent = document.body.classList.contains('dark') ? 'Light' : 'Dark';
    });
  });
}

// ===== Attach add-to-cart buttons used on many pages =====
function attachAddToCartButtons(){
  document.querySelectorAll('.btn-add').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = +btn.dataset.id;
      addToCart(id);
    });
  });
}

// ===== Init depending on page =====
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  initDarkToggle();
  renderFeatured();
  renderProductsPage();
  renderProductDetails();
  renderCartPage();
  initContactForm();
  attachAddToCartButtons();
});