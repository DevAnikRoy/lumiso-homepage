import "./style.css";

const header = document.querySelector("#header");
const menuBtn = document.querySelector("#menuBtn");
const nav = document.querySelector("#nav");
const productCards = [...document.querySelectorAll(".product-card")];
const emptyFilter = document.querySelector("#emptyFilter");
const cartCount = document.querySelector("#cartCount");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const checkoutBtn = document.querySelector("#checkoutBtn");
const searchModal = document.querySelector("#searchModal");
const searchInput = document.querySelector("#searchInput");
const searchResults = document.querySelector("#searchResults");
const finderForm = document.querySelector("#finderForm");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CART_KEY = "lumiso-cart";

const products = productCards.map((card) => ({
  id: card.dataset.id,
  name: card.dataset.name,
  price: Number(card.dataset.price),
  category: card.dataset.category,
  image: card.dataset.image,
  el: card,
}));

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
};

const writeCart = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
};

let cart = readCart();

const formatPrice = (n) => `${Number(n).toLocaleString()} BDT`;

const cartQty = () => cart.reduce((sum, item) => sum + item.qty, 0);

const renderCart = () => {
  cartCount.textContent = String(cartQty());

  if (!cart.length) {
    cartItems.innerHTML = `<p class="cart-empty">Your cart is empty.</p>`;
    cartTotal.textContent = formatPrice(0);
    checkoutBtn.href = "https://wa.me/8801906388629";
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-row">
        <img src="${item.image}" alt="" />
        <div>
          <h3>${item.name}</h3>
          <p>${formatPrice(item.price)} · Qty ${item.qty}</p>
          <div class="qty">
            <button type="button" data-qty="${item.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <button type="button" data-qty="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <strong>${formatPrice(item.price * item.qty)}</strong>
      </div>`
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotal.textContent = formatPrice(total);
  const message = encodeURIComponent(
    `I want to order from Lumiso:\n${cart
      .map((item) => `• ${item.name} × ${item.qty} (${formatPrice(item.price * item.qty)})`)
      .join("\n")}\nTotal: ${formatPrice(total)}`
  );
  checkoutBtn.href = `https://wa.me/8801906388629?text=${message}`;
};

const addToCart = (product) => {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });
  writeCart(cart);
  renderCart();
};

const changeQty = (id, delta) => {
  cart = cart
    .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  writeCart(cart);
  renderCart();
};

const setFilter = (filter, query = "", sort = "featured") => {
  document.querySelectorAll(".category-card").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.filter === filter);
  });

  const q = query.trim().toLowerCase();
  let visible = products.filter((product) => {
    const matchesCategory = filter === "all" || product.category.includes(filter);
    const matchesQuery = !q || product.name.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  if (sort === "price-low") visible = [...visible].sort((a, b) => a.price - b.price);
  if (sort === "price-high") visible = [...visible].sort((a, b) => b.price - a.price);

  products.forEach((product) => product.el.classList.add("is-hidden"));
  visible.forEach((product) => product.el.classList.remove("is-hidden"));

  const grid = document.querySelector("#productGrid");
  visible.forEach((product) => grid.appendChild(product.el));

  emptyFilter.hidden = visible.length > 0;
};

const openModal = (el) => {
  el.hidden = false;
  document.body.style.overflow = "hidden";
};

const closeModal = (el) => {
  el.hidden = true;
  if (searchModal.hidden && cartDrawer.hidden) document.body.style.overflow = "";
};

const renderSearch = (q) => {
  const query = q.trim().toLowerCase();
  const hits = products.filter((product) => product.name.toLowerCase().includes(query)).slice(0, 6);
  if (!query) {
    searchResults.innerHTML = `<p class="cart-empty">Start typing to search the collection.</p>`;
    return;
  }
  if (!hits.length) {
    searchResults.innerHTML = `<p class="cart-empty">No matches for “${q}”.</p>`;
    return;
  }
  searchResults.innerHTML = hits
    .map(
      (product) => `
      <button class="search-hit" type="button" data-jump="${product.id}">
        <img src="${product.image}" alt="" />
        <span>
          <strong>${product.name}</strong>
          <small>${formatPrice(product.price)}</small>
        </span>
      </button>`
    )
    .join("");
};

header?.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener(
  "scroll",
  () => header?.classList.toggle("is-scrolled", window.scrollY > 8),
  { passive: true }
);

menuBtn?.addEventListener("click", () => {
  const open = nav?.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded", String(Boolean(open)));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuBtn?.setAttribute("aria-expanded", "false");
    if (link.dataset.filter) setFilter(link.dataset.filter);
  });
});

document.querySelectorAll(".category-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    setFilter(btn.dataset.filter);
    document.querySelector("#product")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
});

document.querySelectorAll(".collection-card[data-filter]").forEach((card) => {
  card.addEventListener("click", (event) => {
    event.preventDefault();
    setFilter(card.dataset.filter);
    document.querySelector("#product")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
});

document.querySelectorAll(".add-cart").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".product-card");
    addToCart({
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      image: card.dataset.image,
    });
    openModal(cartDrawer);
  });
});

cartItems?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-qty]");
  if (!btn) return;
  changeQty(btn.dataset.qty, Number(btn.dataset.delta));
});

document.querySelector("#cartBtn")?.addEventListener("click", () => openModal(cartDrawer));
document.querySelector("#cartClose")?.addEventListener("click", () => closeModal(cartDrawer));
cartDrawer?.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeModal(cartDrawer);
});

document.querySelector("#searchBtn")?.addEventListener("click", () => {
  openModal(searchModal);
  renderSearch("");
  searchInput?.focus();
});
document.querySelector("#searchClose")?.addEventListener("click", () => closeModal(searchModal));
searchModal?.addEventListener("click", (event) => {
  if (event.target === searchModal) closeModal(searchModal);
});
searchInput?.addEventListener("input", () => renderSearch(searchInput.value));
searchResults?.addEventListener("click", (event) => {
  const hit = event.target.closest("[data-jump]");
  if (!hit) return;
  closeModal(searchModal);
  setFilter("all");
  const card = products.find((product) => product.id === hit.dataset.jump)?.el;
  card?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
});

finderForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(finderForm);
  setFilter(String(data.get("category") || "all"), String(data.get("q") || ""), String(data.get("sort") || "featured"));
  document.querySelector("#product")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
});

document.querySelectorAll(".finder-chips [data-q]").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".finder-chips [data-q]").forEach((btn) => btn.classList.toggle("is-active", btn === chip));
    const query = chip.dataset.q || "";
    const input = document.querySelector("#finderQuery");
    const category = document.querySelector("#finderCategory");
    const sort = document.querySelector("#finderSort");
    if (input) input.value = query;
    if (category) category.value = "all";
    if (sort) sort.value = "featured";
    setFilter("all", query);
    document.querySelector("#product")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal(searchModal);
    closeModal(cartDrawer);
    nav?.classList.remove("is-open");
  }
});

renderCart();
