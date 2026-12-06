// Size guide helpers. Each product's own measurements live on the product as `sizeGuide`
// (see api/mocks/catalogue.mock.js). All measurements are in inches.

export const MEASUREMENT_NOTES = [
  { key: "height", label: "Height", text: "Measured from the highest point of the shoulder to the bottom hem." },
  { key: "bust", label: "Bust (width)", text: "Measured across the chest from armpit to armpit, with the garment laid flat." },
  { key: "sleeve", label: "Sleeve", text: "Sleeve length of the garment." },
  { key: "upperBody", label: "Upper body", text: "Measured from the highest point of the shoulder to the waist." },
];

// 15.5 -> "15½", 9 -> "9", undefined -> "—"
export function formatInches(value) {
  if (value == null) return "—";
  const whole = Math.floor(value);
  return value - whole === 0.5 ? `${whole}½` : String(value);
}
