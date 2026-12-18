# Solemn — E-commerce Shoe Store

A modern online shoe store built for people with questionable self-control.

**Live demo:** solemn.kaikarimnia.workers.dev

> This is a demo shop running Stripe in **test mode**. No real payments are taken.
> At checkout, pay with the test card `4242 4242 4242 4242`, any future expiry date and any CVC.

Solemn is a full-stack e-commerce project: a React storefront, an API running on Cloudflare Workers, a Cloudflare D1 database, and Stripe Checkout for payments.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Cloudflare Workers with Hono
- **Database:** Cloudflare D1 (SQLite)
- **Payments:** Stripe Checkout (test mode)
- **Hosting:** Cloudflare, deployed automatically from GitHub on every push

## Features

- Interactive shoe storefront with product browsing and descriptions
- Shopping bag with size selection and sold-out sizes
- Server-side validation of items, sizes and prices at checkout
- Stripe Checkout payment flow, with payment verified server-side before an order is marked as paid
- Orders and order items stored in D1

## How It Works

1. The React app loads products from `/api/products`.
2. At checkout, the Worker validates the bag against the database, saves a pending order and creates a Stripe Checkout session.
3. After payment, Stripe sends the customer back and the Worker confirms the payment with Stripe before marking the order as paid.

## Getting Started (local development)

Prerequisites: Node.js and npm.

```bash
git clone https://github.com/KaiKarimnia/Solemn.git
cd Solemn
npm install
```

Copy `.env.example` to `.env` and add your Stripe **test** secret key. Then start the dev servers:

```bash
npm run dev
```

- **Storefront:** http://localhost:5173
- **API:** http://localhost:3001

Local development uses an Express server with a local SQLite file. The live site uses the Worker in `worker/` with D1.

## Project Structure

```text
Solemn/
├── client/     # React storefront
├── worker/     # Cloudflare Worker API (production)
├── server/     # Express API and SQLite seed scripts (local development)
├── wrangler.jsonc
└── README.md
```

## Planned Improvements

- Add product photography
- Build an admin dashboard
- Send order confirmation emails

## About

Solemn is a personal project built to practice full-stack development, serverless deployment and payment integration.