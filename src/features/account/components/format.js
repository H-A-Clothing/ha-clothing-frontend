// All prices on the account pages are shown in Sri Lankan rupees.
export function formatMoney(value) {
  const amount = Number(value);
  if (Number.isNaN(amount)) return '';
  return `LKR ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatStatus(status) {
  if (!status) return '';
  const text = String(status).replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// CSS modifier for the status badge.
export function statusTone(status) {
  switch (status) {
    case 'delivered':
    case 'completed':
    case 'approved':
    case 'published':
    case 'paid':
      return 'good';
    case 'cancelled':
    case 'rejected':
    case 'failed':
      return 'bad';
    case 'refunded':
    case 'partially_refunded':
      return 'info';
    default:
      return 'neutral';
  }
}
