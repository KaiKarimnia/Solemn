import fs from 'node:fs'
import { products } from './products.js'

const q = (v) =>
  v === null || v === undefined ? 'NULL' : `'${String(v).replaceAll("'", "''")}'`

const lines = products.map((p) =>
  `INSERT INTO products (id, name, category, price, description, image, featured, colors, sizes, sold_out) VALUES (` +
  [
    q(p.id),
    q(p.name),
    q(p.category),
    Number(p.price),
    q(p.desc),
    q(p.image),
    p.featured ? 1 : 0,
    q(JSON.stringify(p.colors)),
    q(JSON.stringify(p.sizes)),
    q(JSON.stringify(p.soldOut ?? [])),
  ].join(', ') +
  ');'
)

fs.writeFileSync('server/seed.sql', lines.join('\n'))
console.log(`Wrote ${lines.length} products to server/seed.sql`)