// A side-view sneaker drawn in SVG. Colours come from the product data,
// so every shoe in the shop shares one drawing and needs no image files.
export default function Shoe({ colors, className = '' }) {
  const { body, accent, sole } = colors
  return (
    <svg viewBox="0 0 320 170" className={className} aria-hidden="true" fill="none" strokeLinejoin="round" stroke="#12161D" strokeOpacity=".35" strokeWidth="1.5">
      <path d="M18 122c0-10 8-16 20-16h236c14 0 26 6 28 18 1 8-4 14-14 14H36c-12 0-18-6-18-16Z" fill={sole} />
      <path d="M40 106 50 52c2-9 8-14 17-14h28c6 14 20 22 38 28l44 14c32 8 70 14 98 26H40Z" fill={body} />
      <path d="M214 90c20 5 42 10 61 16h-72c4-6 8-11 11-16Z" fill={accent} />
      <path d="M40 106 50 52c2-9 8-14 17-14l-5 68Z" fill={accent} />
      <path d="M92 100c30-4 62-14 96-14" stroke={accent} strokeOpacity="1" strokeWidth="6" strokeLinecap="round" />
      <path d="M112 58l14 8M126 63l14 8M140 68l14 8M154 73l14 8" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
