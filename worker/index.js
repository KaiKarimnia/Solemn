import { Hono } from 'hono'
import Stripe from 'stripe'

const app = new Hono()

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

// Stripe normally uses Node's networking. Workers use "fetch", so we tell Stripe that.
const getStripe = (env) =>
  new Stripe(env.STRIPE_SECRET_KEY, { httpClient: Stripe.createFetchHttpClient() })

app.get('/api/products', async (c) => {
  const category = c.req.query('category')
  const stmt = category
    ? c.env.DB.prepare('SELECT * FROM products WHERE category = ?').bind(category)
    : c.env.DB.prepare('SELECT * FROM products')
  const { results } = await stmt.all()
  return c.json(results.map(toProduct))
})

app.get('/api/products/:id', async (c) => {
  const row = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?')
    .bind(c.req.param('id'))
    .first()
  if (!row) return c.json({ error: 'Product not found' }, 404)
  return c.json(toProduct(row))
})

app.post('/api/checkout', async (c) => {
  const body = await c.req.json().catch(() => ({}))
  const customer = body?.customer ?? {}
  const items = body?.items
  const clean = (v) => String(v ?? '').trim()
  const name = clean(customer.name)
  const email = clean(customer.email)
  const address = clean(customer.address)
  const city = clean(customer.city)

  if (!name || !address || !city) return c.json({ error: 'Fill in your name, address and city.' }, 400)
  if (!/^\S+@\S+\.\S+$/.test(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (!Array.isArray(items) || items.length === 0) return c.json({ error: 'Your bag is empty.' }, 400)

  let total = 0
  const lines = []
  for (const item of items) {
    const row = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?')
      .bind(String(item?.id))
      .first()
    const product = row ? toProduct(row) : null
    const qty = Number(item?.qty)
    const size = Number(item?.size)
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > 10)
      return c.json({ error: 'One of the items in your bag is invalid.' }, 400)
    if (!product.sizes.includes(size) || product.soldOut.includes(size))
      return c.json({ error: `${product.name} in size ${size} is not available.` }, 409)
    total += product.price * qty
    lines.push({ id: product.id, name: product.name, size, qty, price: product.price })
  }

  const orderId = 'SL-' + Math.random().toString(36).slice(2, 8).toUpperCase()

  // batch() = all-or-nothing, like the old db.transaction()
  await c.env.DB.batch([
    c.env.DB.prepare(
      "INSERT INTO orders (id, name, email, address, city, total, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')",
    ).bind(orderId, name, email, address, city, total),
    ...lines.map((l) =>
      c.env.DB.prepare(
        'INSERT INTO order_items (order_id, product_id, name, size, qty, price) VALUES (?, ?, ?, ?, ?, ?)',
      ).bind(orderId, l.id, l.name, l.size, l.qty, l.price),
    ),
  ])

  // The shop's own address, so Stripe knows where to send the customer back to.
  const origin = new URL(c.req.url).origin

  try {
    const session = await getStripe(c.env).checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      client_reference_id: orderId,
      line_items: lines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: 'eur',
          unit_amount: l.price,
          product_data: { name: `${l.name} (EU ${l.size})` },
        },
      })),
      success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?canceled=1`,
    })
    return c.json({ url: session.url }, 201)
  } catch (err) {
    console.error(err.message)
    return c.json({ error: 'Could not start the payment. Try again.' }, 502)
  }
})

app.get('/api/orders/confirm', async (c) => {
  try {
    const session = await getStripe(c.env).checkout.sessions.retrieve(
      String(c.req.query('session_id')),
    )
    if (session.payment_status !== 'paid') return c.json({ error: 'Payment not completed.' }, 402)
    await c.env.DB.prepare("UPDATE orders SET status = 'paid' WHERE id = ?")
      .bind(session.client_reference_id)
      .run()
    return c.json({ orderId: session.client_reference_id, total: session.amount_total })
  } catch {
    return c.json({ error: 'Could not verify the payment.' }, 400)
  }
})

export default app