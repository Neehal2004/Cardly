// Path to the fallback placeholder image shown on every product card
const PLACEHOLDER_IMG = "assets/placeholder.png";

// Local product catalog (each item matches the fields used in the card UI)
const PRODUCTS = [
  {
    id: 1,
    title: "Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops",
    price: 109.95,
    category: "men's clothing",
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: "Mens Casual Premium Slim Fit T-Shirts",
    price: 22.3,
    category: "men's clothing",
    rating: { rate: 4.1, count: 259 },
  },
  {
    id: 3,
    title: "Mens Cotton Jacket",
    price: 55.99,
    category: "men's clothing",
    rating: { rate: 4.7, count: 500 },
  },
  {
    id: 5,
    title: "John Hardy Women's Legends Naga Gold & Silver Dragon Station Chain Bracelet",
    price: 695.0,
    category: "jewelery",
    rating: { rate: 4.6, count: 400 },
  },
  {
    id: 6,
    title: "Solid Gold Petite Micropave",
    price: 168.0,
    category: "jewelery",
    rating: { rate: 3.9, count: 70 },
  },
  {
    id: 9,
    title: "WD 2TB Elements Portable External Hard Drive - USB 3.0",
    price: 64.0,
    category: "electronics",
    rating: { rate: 3.3, count: 203 },
  },
  {
    id: 13,
    title: "Acer SB220Q bi 21.5 inches Full HD (1920 x 1080) IPS Ultra-Thin",
    price: 599.0,
    category: "electronics",
    rating: { rate: 2.9, count: 250 },
  },
  {
    id: 15,
    title: "BIYLACLESEN Women's 3-in-1 Snowboard Jacket Winter Coats",
    price: 56.99,
    category: "women's clothing",
    rating: { rate: 2.6, count: 235 },
  },
];

// Maps raw category keys from PRODUCTS to nicer labels for pills and headings
const CATEGORY_LABELS = {
  all: "All",
  "men's clothing": "Men's Clothing",
  jewelery: "Jewelry",
  electronics: "Electronics",
  "women's clothing": "Women's Clothing",
};

// App state: currently selected filter, search text, and cart quantities ({ productId: qty })
let activeCategory = "all";
// let searchQuery = "";
const cart = {};

// Cache references to static elements from index.html
const brandLink = document.getElementById("brandLink");
// const searchInput = document.getElementById("searchInput");
// const searchClearBtn = document.getElementById("searchClearBtn");
const cartTotal = document.getElementById("cartTotal");
const cartBadge = document.getElementById("cartBadge");
const catalogTitle = document.getElementById("catalogTitle");
const catalogSubtitle = document.getElementById("catalogSubtitle");
const categoryFilters = document.getElementById("categoryFilters");
const productGrid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

// Format a number as a rupee price with two decimal places (e.g. 109.95 -> "₹109.95")
function formatRupees(value) {
  return `₹${Number(value).toFixed(2)}`;
}

// Return the display label for a category key, falling back to the raw value
function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

// Recalculate total item count and total price from `cart` and update the header pill
function updateCartSummary() {
  let totalItems = 0;
  let totalPrice = 0;

  for (const [id, qty] of Object.entries(cart)) {
    // Convert string key from Object.entries back to a number to match product.id
    const product = PRODUCTS.find((p) => p.id === Number(id));
    if (!product || qty <= 0) continue;
    totalItems += qty;
    totalPrice += product.price * qty;
  }

  cartBadge.textContent = totalItems;
  cartTotal.textContent = formatRupees(totalPrice);
}

// Build category filter pills dynamically from the unique categories in PRODUCTS
function renderCategories() {
  // Set removes duplicate categories while keeping their first-seen order
  const categories = ["all", ...new Set(PRODUCTS.map((p) => p.category))];
  const buttons = categories.map((cat) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-pill${activeCategory === cat ? " is-active" : ""}`;
    // Store the raw category key in data-category for the click handler
    button.dataset.category = cat;
    button.textContent = getCategoryLabel(cat);
    return button;
  });

  // Replace all existing pills in one DOM operation
  categoryFilters.replaceChildren(...buttons);
}

// Create the bottom control for a card: quantity stepper if in cart, otherwise "Add to cart"
function createActionControl(productId, qty) {
  if (qty > 0) {
    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "qty-btn";
    decBtn.dataset.action = "dec";
    decBtn.dataset.id = productId;
    decBtn.textContent = "−";

    const qtySpan = document.createElement("span");
    qtySpan.className = "qty-value";
    qtySpan.textContent = qty;

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "qty-btn";
    incBtn.dataset.action = "inc";
    incBtn.dataset.id = productId;
    incBtn.textContent = "+";

    stepper.append(decBtn, qtySpan, incBtn);
    return stepper;
  }

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "add-to-cart-btn";
  addBtn.dataset.action = "add";
  addBtn.dataset.id = productId;
  addBtn.textContent = "Add to cart";
  return addBtn;
}

// Create 5 Font Awesome star icons rounded to the nearest half star
function createStars(rate) {
  const stars = document.createElement("span");
  stars.className = "stars";

  // Round to nearest 0.5 (e.g. 3.3 -> 3.5, 4.7 -> 4.5)
  const rounded = Math.round(rate * 2) / 2;

  for (let i = 1; i <= 5; i++) {
    const icon = document.createElement("i");
    if (i <= rounded) {
      icon.className = "fa-solid fa-star";
    } else if (i - 0.5 === rounded) {
      icon.className = "fa-solid fa-star-half-stroke";
    } else {
      icon.className = "fa-regular fa-star";
    }
    stars.append(icon);
  }

  return stars;
}

// Build a single product card element using document.createElement
function createProductCard(product) {
  const qty = cart[product.id] || 0;

  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.id = product.id;

  // Image area
  const media = document.createElement("div");
  media.className = "product-media";
  const img = document.createElement("img");
  img.src = PLACEHOLDER_IMG;
  img.alt = product.title;
  img.className = "product-image";
  media.append(img);

  // Card text and controls
  const body = document.createElement("div");
  body.className = "product-body";

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category;

  const title = document.createElement("h2");
  title.className = "product-title";
  title.title = product.title;
  title.textContent = product.title;

  const rating = document.createElement("div");
  rating.className = "product-rating";
  const stars = createStars(product.rating.rate);
  const ratingMeta = document.createElement("span");
  ratingMeta.className = "rating-meta";
  ratingMeta.textContent = `${product.rating.rate.toFixed(1)} (${product.rating.count})`;
  rating.append(stars, ratingMeta);

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = formatRupees(product.price);

  const actions = document.createElement("div");
  actions.className = "product-actions";
  actions.append(createActionControl(product.id, qty));

  body.append(category, title, rating, price, actions);
  card.append(media, body);
  return card;
}

// Filter PRODUCTS by active category (search commented out), then render matching cards
function renderProducts() {
  // const query = searchQuery.trim().toLowerCase();

  const filtered = PRODUCTS.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    // const matchesSearch =
    //   !query ||
    //   product.title.toLowerCase().includes(query) ||
    //   product.category.toLowerCase().includes(query) ||
    //   getCategoryLabel(product.category).toLowerCase().includes(query);

    // return matchesCategory && matchesSearch;
    return matchesCategory;
  });

  // Update heading and subtitle to reflect the current filter state
  catalogTitle.textContent =
    activeCategory === "all" ? "All products" : getCategoryLabel(activeCategory);
  // catalogSubtitle.textContent = query
  //   ? `Showing ${filtered.length} ${filtered.length === 1 ? "result" : "results"} for "${searchQuery.trim()}".`
  //   : "Pick something you like. Prices are in rupees.";
  catalogSubtitle.textContent = "Pick something you like. Prices are in rupees.";

  // Show the empty state message when no products match
  if (filtered.length === 0) {
    productGrid.replaceChildren();
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  const cards = filtered.map(createProductCard);
  productGrid.replaceChildren(...cards);
}

// Clear the category filter (and search box if re-enabled) back to defaults
function resetFilters() {
  activeCategory = "all";
  // searchQuery = "";
  // searchInput.value = "";
  // searchClearBtn.hidden = true;
  renderCategories();
  renderProducts();
}

// --- Event Listeners ---

// Clicking the Cartly logo resets filters and shows all products
brandLink.addEventListener("click", (e) => {
  e.preventDefault();
  resetFilters();
});

// // Live-filter products as the user types in the search bar
// searchInput.addEventListener("input", (e) => {
//   searchQuery = e.target.value;
//   searchClearBtn.hidden = searchQuery.length === 0;
//   renderProducts();
// });

// // Clear the search input and return focus to it
// searchClearBtn.addEventListener("click", () => {
//   searchQuery = "";
//   searchInput.value = "";
//   searchClearBtn.hidden = true;
//   renderProducts();
//   searchInput.focus();
// });

// Event delegation: handle clicks on any dynamically created category pill
categoryFilters.addEventListener("click", (e) => {
  const pill = e.target.closest("[data-category]");
  if (!pill) return;
  activeCategory = pill.dataset.category;
  renderCategories();
  renderProducts();
});

resetFiltersBtn.addEventListener("click", resetFilters);

// Event delegation: handle Add to cart, +, and − clicks inside any product card
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;

  if (action === "add" || action === "inc") {
    cart[id] = (cart[id] || 0) + 1;
  } else if (action === "dec") {
    if ((cart[id] || 0) > 1) {
      cart[id] -= 1;
    } else {
      // Remove the key entirely when quantity drops to 0 so the card reverts to "Add to cart"
      delete cart[id];
    }
  }

  // Only re-render this card's action button/stepper instead of the whole grid
  const actionsEl = productGrid.querySelector(`.product-card[data-id="${id}"] .product-actions`);
  if (actionsEl) {
    actionsEl.replaceChildren(createActionControl(id, cart[id] || 0));
  }

  updateCartSummary();
});

// Initial render on page load
renderCategories();
renderProducts();
updateCartSummary();
