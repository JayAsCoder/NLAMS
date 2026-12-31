export const inr = (value: number) => {
  if (value >= 10_000_000) return `₹${(value / 10_000_000).toFixed(2)} Cr`
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(1)} L`
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
}

export const date = (value?: string) => value ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value)) : '—'
export const shortDate = (value?: string) => value ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).format(new Date(value)) : '—'
export const titleCase = (value: string) => value.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
export const riskFromScore = (score: number) => score > 80 ? 'Critical' as const : score > 60 ? 'High' as const : score > 30 ? 'Medium' as const : 'Low' as const
