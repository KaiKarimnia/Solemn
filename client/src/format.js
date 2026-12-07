const money = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' })
export const eur = (cents) => money.format(cents / 100)
