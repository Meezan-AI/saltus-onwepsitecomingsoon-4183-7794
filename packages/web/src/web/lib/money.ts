/** Amounts are stored as integer fils/cents (e.g. 45000 = 45.00). Shown with two decimals and thousands separators: 34,624.00. */
export function formatAmount(cents: number): string {
  return (cents / 1000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPriceCents(cents: number, currency = "JOD") {
  return `${formatAmount(cents)} ${currency}`;
}
