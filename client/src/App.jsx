import { useEffect, useState } from 'react'
import Shoe from './Shoe'
import Sheet from './Sheet'
import Cart from './Cart'
import { Bag, Close } from './icons'
import { eur } from './format'

const CATEGORIES = ['All', 'converse', 'Boots', 'Running']

export default function App() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState(null)
  const [sheet, setSheet] = useState(null) // null | 'product' | 'cart'
  const [selected, setSelected] = useState(null)
  const [size, setSize] = useState(null)
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tread-cart')) || [] } catch { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem('tread-cart', JSON.stringify(cart)) } catch { /* storage can be blocked */ }
  }, [cart])

  const load = () => {
    setStatus('loading')
    fetch('/api/products')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((data) => { setProducts(data); setStatus('ready') })
      .catch(() => setStatus('error'))
  }
  useEffect(load, [])

  // When Stripe sends the customer back, the address ends in ?session_id=... or ?canceled=1
useEffect(() => {
  const params = new URLSearchParams(window.location.search)
  const sessionId = params.get('session_id')
  const canceled = params.get('canceled')
  if (canceled) setNotice({ text: 'Payment canceled. Your bag is still here.' })
  if (sessionId) {
    fetch('/api/orders/confirm?session_id=' + encodeURIComponent(sessionId))
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) throw new Error(d.error)
        setCart([])
        setNotice({ text: `Thank you! Order ${d.orderId} is paid (${eur(d.total)}).` })
      })
      .catch((e) => setNotice({ text: e.message || 'Could not verify the payment.' }))
  }
  if (sessionId || canceled) window.history.replaceState({}, '', '/')
}, [])

  const featured = products.find((p) => p.featured)
  const visible = products.filter(
  (p) =>
    (category === 'All' || p.category === category) &&
    p.name.toLowerCase().includes(query.trim().toLowerCase()),
   )
  const count = cart.reduce((n, l) => n + l.qty, 0)
  const closeSheet = () => setSheet(null)

  const open = (p) => { setSelected(p); setSize(null); setSheet('product') }
  const addToBag = () => {
    setCart((c) => {
      const i = c.findIndex((l) => l.id === selected.id && l.size === size)
      if (i >= 0) return c.map((l, j) => (j === i ? { ...l, qty: Math.min(10, l.qty + 1) } : l))
      return [...c, { id: selected.id, name: selected.name, price: selected.price, colors: selected.colors, image: selected.image, size, qty: 1 }]
    })
    setSheet('cart')
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between bg-paper/90 px-5 py-4 backdrop-blur-sm md:px-10">
        <a href="#top" className="font-display text-2xl font-bold tracking-tight">Solemn</a>
        <button onClick={() => setSheet('cart')} aria-label={`Open bag, ${count} items`} className="relative grid size-11 place-items-center rounded-full transition-transform duration-150 ease-out-strong active:scale-95">
          <Bag />
          {count > 0 && <span className="absolute right-0 top-0 grid min-w-5 place-items-center rounded-full bg-cobalt px-1 text-xs font-semibold tabular-nums text-white">{count}</span>}
        </button>
      </header>

      {notice && (
  <div role="status" className="mx-auto max-w-6xl px-5 md:px-10">
    <p className="flex items-center justify-between gap-4 rounded-2xl bg-mist px-5 py-4 font-medium">
      {notice.text}
      <button onClick={() => setNotice(null)} className="btn btn-quiet h-9 px-4 text-sm">Close</button>
    </p>
  </div>
)}

      <main id="top">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-10 md:px-10 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="font-display text-5xl font-semibold leading-[1.02] tracking-[-0.03em] md:text-7xl">Shoes for the walk you actually take.</h1>
            <p className="mt-6 max-w-md text-lg text-slate">Eight honest pairs for running, trails, courts and every day in between. Free returns for 30 days.</p>
            <a href="#shop" className="btn mt-8">Shop the range</a>
          </div>
          {featured && (
            <button onClick={() => open(featured)} className="slide-in group rounded-[2rem] bg-mist p-8 text-left md:p-12">
              {featured.image ? (
                <img src={featured.image} alt={featured.name} className="aspect-[4/3] w-full rounded-2xl object-cover"/>
              ) : (
                <Shoe colors={featured.colors} className="-rotate-6 w-full drop-shadow-[0_24px_10px_rgb(18_22_29/0.22)]"/>
              )}
              <span className="mt-6 flex items-baseline justify-between">
                <span className="font-display text-2xl font-semibold">{featured.name}</span>
                <span className="tabular-nums text-slate">{eur(featured.price)}</span>
              </span>

            </button>
          )}
        </section>

        <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold tracking-tight">All shoes</h2>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search shoes" aria-label="Search shoes" className="field max-w-xs" />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((c) => <button key={c} className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
            </div>
          </div>

          {status === 'loading' && <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/5] rounded-2xl bg-mist/70" />)}</div>}
          {status === 'error' && (
            <div className="mt-8 rounded-2xl bg-mist p-8">
              <p className="font-medium">We couldn't load the shoes.</p>
              <p className="mt-1 text-slate">Make sure the server is running with <code>npm run dev</code>, then try again.</p>
              <button className="btn mt-5" onClick={load}>Try again</button>
            </div>
          )}
          {status === 'ready' && visible.length === 0 && <p className="mt-8 text-slate">No shoes in this category yet.</p>}
          {status === 'ready' && (
            <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {visible.map((p, i) => (
                <li key={p.id} className="rise" style={{ animationDelay: `${i * 40}ms` }}>
                  <button onClick={() => open(p)} className="card block w-full text-left">
                    <span className="relative grid aspect-[4/5] place-items-center rounded-2xl bg-mist p-4">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="shoe absolute inset-0 h-full w-full rounded-2xl object-cover"/>
                      ) : (
                        <Shoe colors={p.colors} className="shoe w-full"/>
                      )}                    </span>
                    <span className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="font-medium">{p.name}</span>
                      <span className="tabular-nums">{eur(p.price)}</span>
                    </span>
                    <span className="text-sm text-slate">{p.category}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="border-t border-ink/10 px-5 py-8 text-sm text-slate md:px-10">Solemn is a demo shop. Payments run in test mode</footer>

      <Sheet open={sheet === 'product'} onClose={closeSheet} label={selected?.name ?? 'Product'}>
        {selected && (
          <>
            <header className="flex justify-end px-6 py-5">
              <button onClick={closeSheet} aria-label="Close" className="grid size-10 place-items-center rounded-full transition-transform duration-150 ease-out-strong active:scale-95"><Close /></button>
            </header>
            <div className="flex-1 overflow-y-auto px-6">
              <div className="rounded-2xl bg-mist p-6">
                {selected.image ? (
                  <img src={selected.image} alt={selected.name} className="aspect-[4/3] w-full rounded-xl object-cover"/>
                ) : (
                  <Shoe colors={selected.colors} className="w-full"/>
                )
                }
              </div>
              <h2 className="mt-6 font-display text-3xl font-semibold tracking-tight">{selected.name}</h2>
              <p className="mt-1 tabular-nums text-xl">{eur(selected.price)}</p>
              <p className="mt-4 max-w-prose text-slate">{selected.desc}</p>
              <h3 className="mt-8 text-sm font-medium">Choose your size (EU)</h3>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {selected.sizes.map((s) => {
                  const out = selected.soldOut.includes(s)
                  return (
                    <button key={s} disabled={out} aria-pressed={size === s} onClick={() => setSize(s)} className="chip h-11 px-0 tabular-nums disabled:cursor-not-allowed disabled:line-through disabled:opacity-40">{s}</button>
                  )
                })}
              </div>
            </div>
            <footer className="p-6">
              <button className="btn w-full" disabled={!size} onClick={addToBag}>{size ? `Add size ${size} to bag` : 'Choose a size'}</button>
            </footer>
          </>
        )}
      </Sheet>

      <Sheet open={sheet === 'cart'} onClose={closeSheet} label="Shopping bag">
        <Cart cart={cart} setCart={setCart} onClose={closeSheet} />
      </Sheet>
    </>
  )
}
