/**
 * Compatible with formatPrice in the existing platform lib/utils.ts.
 * IQD: rounded integer with en-US grouping and a trailing " IQD".
 * USD: Intl currency with two decimal places.
 */
export function formatPrice(price: number, currency: string = 'IQD'): string {
  if (currency === 'IQD') {
    return `${Math.round(price).toLocaleString('en-US')} IQD`
  }
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
}

export function normalizeCurrency(value: string | null | undefined): 'IQD' | 'USD' {
  return value === 'USD' ? 'USD' : 'IQD'
}
