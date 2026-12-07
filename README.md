# Solemn — E-commerce Shoe Store

A modern online shoe store built for people with questionable self-control.

Solemn is a full-stack e-commerce project featuring a React storefront, an Express API, and a clean, modern shopping experience.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **Languages:** JavaScript, HTML, CSS

## Features

- Interactive shoe storefront
- Product browsing and product descriptions
- Express API for product data
- Checkout endpoint with server-side price validation
- Production build served by Express

## Getting Started

### Prerequisites

- Node.js and npm installed

### Installation

Clone the repository:

```bash
git clone https://github.com/KaiKarimnia/Solemn.git
cd Solemn
```

Install dependencies:

```bash
npm install
```

Start the development servers:

```bash
npm run dev
```

The application runs locally at:

- **Storefront:** http://localhost:5173
- **API:** http://localhost:3001

### Production

Build the frontend and start the Express server:

```bash
npm run build
npm start
```

The production application is served at http://localhost:3001.

## Project Structure

```text
Solemn/
├── client/     # React storefront and Vite configuration
├── server/     # Express API
└── README.md
```

## Planned Improvements

- Integrate a real database
- Add Stripe Checkout for payment processing
- Add product photography
- Build an admin dashboard

## About

Solemn is a personal web development project built to practice frontend and backend development, API integration, and e-commerce functionality.

