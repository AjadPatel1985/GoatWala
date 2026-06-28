export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(amount)
}

/** ISO date string (YYYY-MM-DD) for plan expiry from duration in months */
export function computePlanDueDate(months: number, from = new Date()): string {
  const duration = Number.isFinite(months) && months >= 1 ? Math.floor(months) : 12
  const due = new Date(from)
  due.setMonth(due.getMonth() + duration)
  return due.toISOString().slice(0, 10)
}

export function formatPlanPriceLabel(priceInr: number, months?: number | null): string {
  const price = priceInr.toLocaleString('en-IN')
  const duration = months != null && months >= 1 ? months : 12
  return `₹${price} / ${duration} mo`
}
