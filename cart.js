// ---- Configuration ----
const WHATSAPP_NUMBER = "917488903486"; // country code + number, no + or spaces

const PRODUCTS = [
  {
    id: "la-cherub-tee",
    name: "LA Cherub Tee",
    price: 599,
    image: "assets/la-cherub-tee.png",
    description: "Black tee, cherub graphic with green star print. \"Los Angeles shines with dreamers, stars, and gentle cherub wings.\""
  },
  {
    id: "protection-longsleeve",
    name: "Protection Long Sleeve",
    price: 699,
    image: "assets/protection-longsleeve.png",
    description: "Black long sleeve with lace-panel sleeves and gothic angel graphic."
  },
  {
    id: "nirvana-california-tee",
    name: "Nirvana California Tee",
    price: 699,
    image: "assets/nirvana-california-tee.png",
    description: "Oversized long sleeve, polka-dot panel sleeves, band-poster style graphic."
  },
  {
    id: "gradient-wings-tee",
    name: "Gradient Wings Tee",
    price: 1299,
    image: "assets/gradient-wings-tee.png",
    description: "Black tee, distressed wing and gothic cross print with handwritten script detailing."
  },
  {
    id: "ship-model",
    name: "Handcrafted Ship Model",
    price: 999,
    image: "assets/ship-model.jpg",
    description: "Wooden tall-ship display piece, hand-rigged sails and anchor detail. Shelf or desk decor."
  },
  {
    id: "ninja-keychain",
    name: "Ninja Warrior Keychain",
    price: 150,
    image: "assets/ninja-keychain.jpg",
    description: "Mini anime-warrior figure keychain with wrist strap. Multiple characters and colours available."
  },
  {
    id: "flame-polo-longsleeve",
    name: "Flame Polo Long Sleeve",
    price: 799,
    image: "assets/flame-polo-longsleeve.png",
    description: "Red long sleeve with distressed antler-flame graphic and matching sleeve print."
  }
];

// ---- Cart state (persisted in localStorage) ----
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("thirtysonic_cart")) || {};
  } catch {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem("thirtysonic_cart", JSON.stringify(cart));
  renderCartPanel();
  updateCartCount();
}

function addToCart(productId) {
  const cart = getCart();
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart(cart);
  openCart();
}

function removeFromCart(productId) {
  const cart = getCart();
  delete cart[productId];
  saveCart(cart);
}

function changeQty(productId, delta) {
  const cart = getCart();
  const next = (cart[productId] || 0) + delta;
  if (next <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = next;
  }
  saveCart(cart);
}

function cartTotal() {
  const cart = getCart();
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const product = PRODUCTS.find(p => p.id === id);
    return sum + (product ? product.price * qty : 0);
  }, 0);
}

function cartItemCount() {
  const cart = getCart();
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}

// ---- Rendering ----
function renderProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = PRODUCTS.map((p, i) => `
    <div class="card reveal-card" style="transition-delay:${(i % 3) * 90}ms">
      <div class="card-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card-content">
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <p class="price">₹${p.price}</p>
        <div class="card-actions">
          <button class="btn btn-secondary add-to-cart-btn" data-id="${p.id}">Add to Cart</button>
          <button class="btn btn-primary buy-now-btn" data-id="${p.id}">Buy Now</button>
        </div>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn.dataset.id));
  });
  grid.querySelectorAll(".buy-now-btn").forEach(btn => {
    btn.addEventListener("click", () => buyNowSingle(btn.dataset.id));
  });

  document.dispatchEvent(new CustomEvent("products-rendered"));
}

function updateCartCount() {
  document.getElementById("cart-count").textContent = cartItemCount();
}

function renderCartPanel() {
  const cart = getCart();
  const itemsEl = document.getElementById("cart-items");
  const entries = Object.entries(cart);

  if (entries.length === 0) {
    itemsEl.innerHTML = `<p class="cart-empty">Your cart is empty.</p>`;
  } else {
    itemsEl.innerHTML = entries.map(([id, qty]) => {
      const product = PRODUCTS.find(p => p.id === id);
      if (!product) return "";
      return `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}">
          <div class="cart-item-info">
            <p class="cart-item-name">${product.name}</p>
            <p class="cart-item-price">₹${product.price} × ${qty} = ₹${product.price * qty}</p>
            <div class="cart-item-qty">
              <button class="qty-btn" data-id="${id}" data-delta="-1">−</button>
              <span>${qty}</span>
              <button class="qty-btn" data-id="${id}" data-delta="1">+</button>
              <button class="remove-btn" data-id="${id}">Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    itemsEl.querySelectorAll(".qty-btn").forEach(btn => {
      btn.addEventListener("click", () => changeQty(btn.dataset.id, Number(btn.dataset.delta)));
    });
    itemsEl.querySelectorAll(".remove-btn").forEach(btn => {
      btn.addEventListener("click", () => removeFromCart(btn.dataset.id));
    });
  }

  document.getElementById("cart-total").textContent = `₹${cartTotal()}`;
}

// ---- Cart panel open/close ----
function openCart() {
  document.getElementById("cart-panel").classList.add("open");
  document.getElementById("cart-overlay").classList.add("open");
}
function closeCart() {
  document.getElementById("cart-panel").classList.remove("open");
  document.getElementById("cart-overlay").classList.remove("open");
}

// ---- WhatsApp checkout ----
function buildWhatsAppLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function buyNowSingle(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const message =
    `Hi Thirtysonic! I'd like to order:\n\n` +
    `${product.name} — ₹${product.price}\n\n` +
    `Please confirm availability and next steps.`;
  window.open(buildWhatsAppLink(message), "_blank");
}

function buyNowCart() {
  const cart = getCart();
  const entries = Object.entries(cart);
  if (entries.length === 0) {
    alert("Your cart is empty — add something first!");
    return;
  }
  const lines = entries.map(([id, qty]) => {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return "";
    return `• ${product.name} — ₹${product.price} × ${qty} = ₹${product.price * qty}`;
  }).join("\n");

  const message =
    `Hi Thirtysonic! I'd like to order:\n\n${lines}\n\n` +
    `Total: ₹${cartTotal()}\n\n` +
    `Please confirm availability and next steps.`;

  window.open(buildWhatsAppLink(message), "_blank");
}

// ---- Init ----
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCartPanel();
  updateCartCount();

  document.getElementById("cart-toggle").addEventListener("click", openCart);
  document.getElementById("cart-close").addEventListener("click", closeCart);
  document.getElementById("cart-overlay").addEventListener("click", closeCart);
  document.getElementById("cart-checkout").addEventListener("click", buyNowCart);
});
