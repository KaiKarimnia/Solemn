import db from './db.js'
import { products } from './products.js'

const insert = db.prepare(`
  INSERT INTO products (id, name, category, price, description, image, featured, colors, sizes, sold_out)
  VALUES (@id, @name, @category, @price, @description, @image, @featured, @colors, @sizes, @sold_out)
`)


const seed = db.transaction(() => {
  db.prepare('DELETE FROM products').run()
  for (const p of products) {
    insert.run({
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      description: p.desc ?? null,
      image: p.image ?? null,
      featured: p.featured ? 1 : 0,
      colors: JSON.stringify(p.colors),
      sizes: JSON.stringify(p.sizes),
      sold_out: JSON.stringify(p.soldOut ?? []),
    })
  }
})

seed()
console.log(`Seeded ${products.length} products`)