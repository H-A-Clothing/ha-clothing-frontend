// Shared helpers for the product admin screens.

// Turns an API error into one readable line: the message plus any field messages.
export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  const fields = error?.details ? Object.values(error.details).join(" ") : "";
  return [error?.message ?? fallback, fields].filter(Boolean).join(" — ");
}