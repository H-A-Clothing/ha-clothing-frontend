// Turns the API's 422 details list into { fieldName: message }.
export function fieldErrorsFrom(err) {
  const out = {};
  if (Array.isArray(err?.details)) {
    for (const d of err.details) {
      if (d.field && !out[d.field]) out[d.field] = d.message;
    }
  }
  return out;
}
