// Mock catalogue data and filtering, used until the backend catalogue module is merged.
// The response shapes here are the contract the backend should return.
// Products are H&A's real designs, taken from the store's size guide sheet.
// To add a photo, put the file in public/images/products/ and set `image: "/images/products/<file>"`.

export const COLORS = {
  white: { name: "White", hex: "#f5f2ec" },
  black: { name: "Black", hex: "#1c1724" },
  purple: { name: "Purple", hex: "#8e6cc9" },
  greenBlue: { name: "Green Blue", hex: "#3f8f8c" },
  leopard: { name: "Leopard Print", hex: "#8a7a6b" },
};

export const CATEGORIES = [
  { slug: "t-shirts", label: "T-shirts", note: "Easy everyday tees", image: "/products/puppy-t-shirt-1.jpg" },
  { slug: "tops", label: "Tops", note: "Signature tops", image: "/products/black-butterfly-top-1.jpg" },
  { slug: "blouses", label: "Blouses", note: "Relaxed and oversized blouses", image: "/products/purple-long-sleeve-blouse-1.jpg" },
  { slug: "dresses", label: "Dresses & Frocks", note: "Fluid silhouettes", image: "/products/white-floral-frock-1.jpg" },
];

// Prices in LKR, by design number. null = price not set yet (the shop shows "Price coming soon"
// and the item can't be added to the bag until a price is filled in).
const PRICES = {
  1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null, 8: null, 9: null,
  10: null, 11: null, 12: null, 13: null, 14: null, 15: null, 16: null, 17: null,
};

// PLACEHOLDER: stock per size until real stock comes from the inventory module.
const PLACEHOLDER_STOCK = 5;

// Measurements (inches) for each size, straight from the size guide sheet:
//   height = shoulder to hem, bust = armpit to armpit (flat), sleeve = the sheet's "Hand" column,
//   upperBody = shoulder to waist (frocks only).
const DESIGNS = [
  { design: 1, name: "Polo T-shirt – Rib", category: "t-shirts", colors: [],
    measurements: [{ size: "Free size", height: 19, bust: 15.5, sleeve: 8 }] },
  { design: 2, name: "Knitted Top", category: "tops", colors: [],
    measurements: [{ size: "Free size", height: 18, bust: 16, sleeve: 5 }] },
  { design: 3, name: "Purple Long Sleeve Blouse", category: "blouses", colors: [COLORS.purple],
    measurements: [
      { size: "M", height: 22, bust: 18, sleeve: 21 },
      { size: "L", height: 22, bust: 20, sleeve: 21 },
      { size: "XL", height: 22, bust: 21, sleeve: 22 },
    ] },
  { design: 4, name: "Heart T-shirt", category: "t-shirts", colors: [],
    measurements: [{ size: "Free size", height: 23, bust: 20, sleeve: 7 }] },
  { design: 5, name: "White Top", category: "tops", colors: [COLORS.white],
    measurements: [{ size: "Free size", height: 20, bust: 18.5, sleeve: 5 }] },
  { design: 6, name: "Floral Oversized Top", category: "blouses", colors: [],
    measurements: [{ size: "Free size", height: 26, bust: 23, sleeve: 17 }] },
  { design: 7, name: "White Floral Frock", category: "dresses", colors: [COLORS.white],
    measurements: [
      { size: "L", height: 36, bust: 16, sleeve: 10, upperBody: 12.5 },
      { size: "XL", height: 36, bust: 17, sleeve: 10, upperBody: 13 },
      { size: "2XL", height: 36, bust: 18, sleeve: 10.5, upperBody: 13.5 },
    ] },
  { design: 8, name: "Green Blue Oversized Blouse", category: "blouses", colors: [COLORS.greenBlue],
    measurements: [{ size: "Free size", height: 23, bust: 20, sleeve: 22 }] },
  { design: 9, name: "Leopard Top", category: "tops", colors: [COLORS.leopard], badge: "New",
    image: "/images/products/leopard-top.jpg",
    measurements: [{ size: "M", height: 19, bust: 18, sleeve: 19 }] },
  { design: 10, name: "White Butterfly Lace Top", category: "tops", colors: [COLORS.white], badge: "New",
    image: "/images/products/white-butterfly-lace-top.jpg",
    measurements: [
      { size: "Free size", height: 16, bust: 18.5, sleeve: 25 },
      { size: "L", height: 19, bust: 19, sleeve: 19 },
      { size: "XL", height: 20, bust: 20, sleeve: 19 },
      { size: "2XL", height: 21, bust: 21, sleeve: 20 },
    ] },
  { design: 11, name: "Bow Oversized Blouse", category: "blouses", colors: [],
    measurements: [
      { size: "L", height: 23, bust: 20, sleeve: 15 },
      { size: "XL", height: 23.5, bust: 21.5, sleeve: 15 },
      { size: "2XL", height: 24, bust: 23, sleeve: 15 },
    ] },
  { design: 12, name: "Pooh T-shirt", category: "t-shirts", colors: [],
    measurements: [{ size: "Free size", height: 26, bust: 22, sleeve: 9 }] },
  { design: 13, name: "Dog Paw T-shirt", category: "t-shirts", colors: [],
    measurements: [{ size: "Free size", height: 27, bust: 22, sleeve: 9.5 }] },
  { design: 14, name: "Puppy T-shirt", category: "t-shirts", colors: [],
    measurements: [{ size: "Free size", height: 26, bust: 21, sleeve: 8 }] },
  { design: 15, name: "Black Butterfly Top", category: "tops", colors: [COLORS.black],
    measurements: [{ size: "Free size", height: 23, bust: 16, sleeve: 6 }] },
  { design: 16, name: "Check Top", category: "tops", colors: [],
    measurements: [
      { size: "M", height: 19, bust: 14.5, sleeve: 3.5 },
      { size: "L", height: 19, bust: 15.5, sleeve: 3.5 },
      { size: "XL", height: 19, bust: 17, sleeve: 3.5 },
    ] },
  { design: 17, name: "Lace Top", category: "tops", colors: [],
    measurements: [{ size: "Free size", height: 17, bust: 16, sleeve: 10 }] },
];

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const singular = { "t-shirts": "T-shirt", tops: "Top", blouses: "Blouse", dresses: "Frock" };

// ids start at 101 so bags/wishlists saved with the old example products (ids 1–16) don't match.
export const PRODUCTS = DESIGNS.map((d) => {
  const slug = slugify(d.name);
  const image = d.image ?? `/products/${slug}-1.jpg`;
  const images = [
    { url: image, altText: `${d.name} front view` },
    ...(slug === "green-blue-oversized-blouse"
      ? []
      : [{ url: `/products/${slug}-2.jpg`, altText: `${d.name} back view` }]),
  ];

  return {
    id: 100 + d.design,
    design: d.design,
    slug,
    name: d.name,
    category: d.category,
    collection: singular[d.category],
    price: PRICES[d.design],
    salePrice: null,
    badge: d.badge ?? null,
    isNewArrival: d.badge === "New",
    colors: d.colors,
    image,
    images,
    sizes: d.measurements.map((m) => ({ size: m.size, stock: PLACEHOLDER_STOCK })),
    sizeGuide: d.measurements,
    createdAt: "2026-12-01",
    sold: 0,
    description: "An H&A design, made in small batches. See the size guide for this piece's exact measurements.",
    fabric: "Gentle hand wash cold. Do not tumble dry.",
  };
});

export const PRICE_RANGE = { min: 0, max: 25000 };

const categoryLabel = (slug) => CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
const effectivePrice = (p) => p.salePrice ?? p.price ?? 0;
const totalStock = (p) => p.sizes.reduce((sum, s) => sum + s.stock, 0);

export function toListItem(product) {
  return {
    ...product,
    categoryLabel: categoryLabel(product.category),
    inStock: totalStock(product) > 0,
    stock: totalStock(product),
  };
}

const SORTERS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.design - a.design,
  price_asc: (a, b) => effectivePrice(a) - effectivePrice(b),
  price_desc: (a, b) => effectivePrice(b) - effectivePrice(a),
  bestselling: (a, b) => b.sold - a.sold,
};

// Mirrors the planned GET /catalogue/products query parameters.
export function queryProducts({
  category, q, sizes: sizeFilter = [], colors = [], minPrice, maxPrice,
  inStock, collection, sort = "newest", page = 1, limit = 12,
} = {}) {
  let list = PRODUCTS.map(toListItem);

  if (category) list = list.filter((p) => p.category === category);
  if (collection === "new") list = list.filter((p) => p.isNewArrival);
  if (collection === "sale") list = list.filter((p) => p.salePrice !== null);
  if (collection === "bestsellers") list = [...list].sort(SORTERS.bestselling).slice(0, 8);
  if (q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const text = `${p.name} ${p.collection} ${p.categoryLabel}`.toLowerCase();
      return words.some((word) => text.includes(word));
    });
  }
  if (sizeFilter.length) {
    list = list.filter((p) => p.sizes.some((s) => sizeFilter.includes(s.size) && s.stock > 0));
  }
  if (colors.length) list = list.filter((p) => p.colors.some((c) => colors.includes(c.name)));
  // Products without a price yet are kept when filtering by price.
  if (minPrice != null) list = list.filter((p) => p.price == null || effectivePrice(p) >= minPrice);
  if (maxPrice != null) list = list.filter((p) => p.price == null || effectivePrice(p) <= maxPrice);
  if (inStock) list = list.filter((p) => p.inStock);

  if (collection !== "bestsellers") list = [...list].sort(SORTERS[sort] ?? SORTERS.newest);

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return { items: list.slice(start, start + limit), total, page, totalPages };
}

export function findProduct(slug) {
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return null;
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4)
    .map(toListItem);
  return { ...toListItem(product), related };
}

export function categoriesWithCounts() {
  return CATEGORIES.map((c) => ({
    ...c,
    count: PRODUCTS.filter((p) => p.category === c.slug).length,
  }));
}
