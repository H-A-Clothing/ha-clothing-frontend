// DRAFT policy text. Confirm the real wording with the business before going live.
// Edit the lists below; the account pages read everything from here.
export const RETURN_WINDOW_DAYS = 14;

export const RETURN_POLICY = [
  `Contact us within ${RETURN_WINDOW_DAYS} days of delivery.`,
  'Items should be unworn and unwashed, with the original tags attached.',
  'Tell us your order number and the items you would like to return or exchange.',
];

export const REFUND_POLICY = [
  'Once we receive and check the item, we will confirm your refund on WhatsApp.',
  'Approved refunds are sent back through the original payment method.',
  'We will tell you the refund amount and timing when we confirm it.',
];

// International format, digits only, no "+" and no leading 0 (for example 94771234567).
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

export function whatsappLink(orderNumber) {
  if (!WHATSAPP_NUMBER) return null;
  const about = orderNumber ? ` for order ${orderNumber}` : '';
  const text = `Hi H&A Clothing, I would like to ask about a return or refund${about}.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
