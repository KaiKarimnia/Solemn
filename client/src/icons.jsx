// One stroke weight (1.75) for every icon so they feel like a family.
const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
export const Bag = () => <svg {...base}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
export const Close = () => <svg {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
export const Plus = () => <svg {...base}><path d="M12 5v14M5 12h14" /></svg>
export const Minus = () => <svg {...base}><path d="M5 12h14" /></svg>
