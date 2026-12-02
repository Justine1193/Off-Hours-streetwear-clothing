const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })

/** Prices are stored in cents. */
export const formatPrice = (cents) => fmt.format(cents / 100)
