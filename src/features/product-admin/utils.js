// Shared helpers for the product admin screens.

// Turns an API error into one readable line: the message plus any field messages.
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  const fields = error?.details ? Object.values(error.details).join(" ") : "";
  return [error?.message ?? fallback, fields].filter(Boolean).join(" — ");
}


// The store currency is still to be agreed by the team; change the label here in one place.
export const CURRENCY_LABEL = "Rs.";
export function formatMoney(amount) {
  const value = Number(amount) || 0;
  return `${CURRENCY_LABEL} ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Same list the backend accepts for variants.
export const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Free"];