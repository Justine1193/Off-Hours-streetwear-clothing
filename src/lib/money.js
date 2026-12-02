const fmt = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0 })

/** Prices are stored in centavos (Philippine pesos). */
export const formatPrice = (centavos) => fmt.format(centavos / 100)
