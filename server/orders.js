import db from './db.js'

console.table(db.prepare('SELECT id, name, total, status, created_at FROM orders ORDER BY created_at DESC').all())
console.table(db.prepare('SELECT order_id, name, size, qty FROM order_items').all())