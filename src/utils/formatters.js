const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
})

/**
 * Format a numeric value as Indian Rupees (e.g. ₹1,00,000).
 * Safely guards against NaN, Infinity, -0, and invalid values.
 */
export function formatINR(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) {
    return inrFormatter.format(0)
  }
  const rounded = Math.round(numeric) || 0
  return inrFormatter.format(rounded)
}

/**
 * Format a number with Indian comma grouping (e.g. 1,00,000).
 */
export function formatIndianNumber(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) {
    return '0'
  }
  const rounded = Math.round(numeric) || 0
  return indianNumberFormatter.format(rounded)
}
