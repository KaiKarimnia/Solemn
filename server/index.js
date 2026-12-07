import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import db from './db.js'
import Stripe from 'stripe'

const app = express()
const PORT = process.env.PORT || 3001
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'


app.use(express.json())
const toProduct = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  price: r.price,
  desc: r.description,
  image: r.image,
  featured: !!r.featured,
  colors: JSON.parse(r.colors),
  sizes: JSON.parse(r.sizes),
  soldOut: JSON.parse(r.sold_out),
})


app.get('/api/products', (req, res) => {
  const { category } = req.query
  const rows = category
    ? db.prepare('SELECT * FROM products WHERE category = ?').all(category)
    : db.prepare('SELECT * FROM products').all()
  res.json(rows.map(toProduct))
})

app.get('/api/products/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Product not found' })
  res.json(toProduct(row))
})

app.post('/api/checkout', async (req, res) => {
  const { customer = {}, items } = req.body ?? {}
  const clean = (v) => String(v ?? '').trim()
  const { name, email, address, city } = Object.fromEntries(
    ['name', 'email', 'address', 'city'].map((k) => [k, clean(customer[k])]),
  )
  if (!name || !address || !city) return res.status(400).json({ error: 'Fill in your name, address and city.' })
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Your bag is empty.' })

  let total = 0
  const lines = []
  for (const item of items) {
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(item.id)
    const product = row ? toProduct(row) : null   
    const qty = Number(item.qty)
    const size = Number(item.size)
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 10)
      return res.status(400).json({ error: 'One of the items in your bag is invalid.' })
    if (!product.sizes.includes(size) || product.soldOut.includes(size))
      return res.status(409).json({ error: `${product.name} in size ${size} is not available.` })
    total += product.price * qty
    lines.push({ id: product.id, name: product.name, size, qty, price: product.price })
  }

  const orderId = 'SL-' + Math.random().toString(36).slice(2, 8).toUpperCase()
const saveOrder = db.transaction(() => {
  db.prepare("INSERT INTO orders (id, name, email, address, city, total, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')").run(orderId, name, email, address, city, total)
  const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, name, size, qty, price) VALUES (?, ?, ?, ?, ?, ?)')
  for (const l of lines) insertItem.run(orderId, l.id, l.name, l.size, l.qty, l.price)
})
saveOrder()
try {
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: email,
    client_reference_id: orderId,
    line_items: lines.map((l) => ({
      quantity: l.qty,
      price_data: { currency: 'eur', unit_amount: l.price, product_data: { name: `${l.name} (EU ${l.size})` } },
    })),
    success_url: `${CLIENT_URL}/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${CLIENT_URL}/?canceled=1`,
  })
  res.status(201).json({ url: session.url })
} catch (err) {
  console.error(err.message)
  res.status(502).json({ error: 'Could not start the payment. Try again.' })
}
})

// Called when Stripe sends the customer back: ask Stripe if the payment really happened.
app.get('/api/orders/confirm', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(String(req.query.session_id))
    if (session.payment_status !== 'paid') return res.status(402).json({ error: 'Payment not completed.' })
    db.prepare("UPDATE orders SET status = 'paid' WHERE id = ?").run(session.client_reference_id)
    res.json({ orderId: session.client_reference_id, total: session.amount_total })
  } catch {
    res.status(400).json({ error: 'Could not verify the payment.' })
  }
})

// In production the same server also serves the built React app.
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
  app.use(express.static(dist))
  app.use((_, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
