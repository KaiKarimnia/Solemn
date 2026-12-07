import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'


const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'shop.db')
const db = new Database(file)

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT,
    image TEXT,
    featured INTEGER NOT NULL DEFAULT 0,
    colors TEXT,
    sizes TEXT,
    sold_out TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'placed',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    order_id TEXT NOT NULL REFERENCES orders(id),
    product_id TEXT NOT NULL,
    name TEXT NOT NULL,
    size INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    price INTEGER NOT NULL
  );
`)

export default db