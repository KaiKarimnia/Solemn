# Solemn: shoe shop (React + Vite + Tailwind + Express)

    npm install
    npm run dev        # API on :3001, site on http://localhost:5173

Production: `npm run build && npm start` (Express serves the built site on :3001).

- `server/`: Express API (products, checkout with server-side price check)
- `client/`: React app (Vite root), Tailwind v4 styles
- Next steps: real database, Stripe Checkout in `/api/checkout`, product photos, admin page.
