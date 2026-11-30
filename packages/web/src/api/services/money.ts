/** Amounts are stored as integer fils (1000 = 1.00). Shown with two decimals and thousands separators, e.g. 34,624.00. */
export function formatAmount(cents: number): string {
  return (cents / 1000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
