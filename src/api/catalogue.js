// Catalogue API calls (Member 1) -> backend modules/catalogue.
import { apiClient, mockResponse } from "./client";
import { USE_MOCKS } from "../utils/constants";
import {
  COLORS,
  PRICE_RANGE,
  PRODUCTS,
  categoriesWithCounts,
  findProduct,
  queryProducts,
  toListItem,
} from "./mocks/catalogue.mock";

function withProductSizeGuide(product) {
  if (product.sizeGuide?.length) return product;
  const sizeGuide = findProduct(product.slug)?.sizeGuide;
  return sizeGuide ? { ...product, sizeGuide } : product;
}

// params: { category, q, sizes[], colors[], minPrice, maxPrice, inStock, collection, sort, page, limit }
// returns: { items, total, page, totalPages }
export function getProducts(params = {}) {
  if (USE_MOCKS) return mockResponse(queryProducts(params));
  return apiClient.get("/catalogue/products", params).then((result) => ({
    ...result,
    items: result.items.map(withProductSizeGuide),
  }));
}

// returns: product with images[{ url, altText }], sizes[{ size, stock }], colors[], sizeGuide[], related[]
export async function getProduct(slug) {
  if (USE_MOCKS) {
    const product = findProduct(slug);
    if (!product) throw Object.assign(new Error("Product not found"), { status: 404 });
    return mockResponse(product);
  }
  return apiClient.get(`/catalogue/products/${slug}`).then(withProductSizeGuide);
}

// returns: [{ slug, label, note, count, image }]
export function getCategories() {
  if (USE_MOCKS) return mockResponse(categoriesWithCounts());
  return apiClient.get("/catalogue/categories");
}

// returns: { categories, colors, priceRange }
export function getFilterOptions() {
  if (USE_MOCKS) {
    return mockResponse({
      categories: categoriesWithCounts(),
      colors: Object.values(COLORS),
      priceRange: PRICE_RANGE,
    });
  }
  return apiClient.get("/catalogue/filters");
}

// Wishlist. Mock mode resolves the locally stored ids to products.
export function getWishlistProducts(ids) {
  if (!ids.length) return Promise.resolve([]);
  if (USE_MOCKS) {
    return mockResponse(PRODUCTS.filter((p) => ids.includes(p.id)).map(toListItem));
  }

  const pageSize = 48;
  const savedIdsBySlug = new Map(
    PRODUCTS.filter((product) => ids.includes(product.id)).map((product) => [product.slug, product.id])
  );
  return getProducts({ limit: pageSize }).then(async (firstPage) => {
    const remainingPages = await Promise.all(
      Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
        getProducts({ limit: pageSize, page: index + 2 })
      )
    );
    return [firstPage, ...remainingPages]
      .flatMap((page) => page.items)
      .flatMap((product) => {
        const savedId = ids.includes(product.id) ? product.id : savedIdsBySlug.get(product.slug);
        return savedId === undefined ? [] : [{ ...product, wishlistId: savedId }];
      });
  });
}

export function addToWishlist(productId) {
  if (USE_MOCKS) return mockResponse(null, 0);
  return apiClient.post("/catalogue/wishlist", { productId });
}

export function removeFromWishlist(productId) {
  if (USE_MOCKS) return mockResponse(null, 0);
  return apiClient.delete(`/catalogue/wishlist/${productId}`);
}
