// Shared frontend constants.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api/v1";
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";

export const STORE_NAME = "H&A Clothing";
// Sri Lankan business: all prices, orders and payments are in Sri Lankan rupees.
export const CURRENCY = "LKR";
export const CURRENCY_SYMBOL = "Rs";

// Sizes used by H&A designs (from the size guide sheet).
export const SIZES = ["Free size", "M", "L", "XL", "2XL"];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest Arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "bestselling", label: "Bestselling" },
];

export const PAYMENT_METHODS = {
  STRIPE: "stripe",
  PAYHERE: "payhere",
};

export const EXPENSE_PAYMENT_METHODS = ["Bank transfer", "Cash", "Card", "Cheque"];

export const PAYMENT_STATUS = {
  PENDING: "pending",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};
