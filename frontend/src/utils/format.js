const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatUsd(priceCents) {
  return USD_FORMATTER.format(priceCents / 100);
}

export function formatCount(value) {
  return new Intl.NumberFormat('en-US').format(value);
}
