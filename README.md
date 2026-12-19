# CryptoSphere

CryptoSphere is a cryptocurrency portfolio platform that combines live market data, portfolio analytics, and secure account management in a single application. Users can monitor real-time prices across the top assets, execute and record trades, and follow portfolio performance through an integrated dashboard.

## Stack

| Layer | Tech |
| --- | --- |
| Client | React 19, Vite, React Router 7, Recharts |
| Server | Node.js, Express 5, Mongoose (MongoDB Atlas) |
| Auth | JWT (1-hour expiry) + bcrypt password hashing + zod request validation |
| External APIs | CoinGecko (market data, prices, sparklines), GNews (crypto news) |

## Features

- **Real-time market data** — browse the top 100 coins by market cap with live prices, 24-hour change, and market caps, with instant search across names and symbols.
- **Instant trade execution** — dedicated buy and sell pages for every coin, with the trade recorded against your holdings the moment it's confirmed.
- **Portfolio analytics** — a dashboard with portfolio value, P&L, holdings with live prices and 7-day sparklines, asset-allocation donut chart, recent transactions, and top movers refreshed every 30 seconds.
- **Secure authentication** — email/password signup and login, bcrypt-hashed passwords, zod-validated request bodies, and server-enforced logout that invalidates outstanding tokens.
- **Crypto news feed** — the latest crypto articles, fetched through the server so the news API key never reaches the browser, and cached client-side for 24 hours.
- **Mobile navigation** — a hamburger menu on public pages and a dedicated bottom tab bar on authenticated pages, so the app remains fully navigable at any device size.
- **Landing page** — hero, features, about, and call-to-action sections with responsive styling.

## Project structure

```
CryptoSphere/
├── CLIENT/                 # React + Vite frontend
│   ├── public/             # favicon, logo, hero animation (served at web root)
│   └── src/
│       ├── components/     # Auth (Login/Signup + AuthNavbar shell), Dashboard, Homepage, Market, News, Sell
│       ├── pages/          # route-level wrappers (App.jsx maps routes to these)
│       ├── App.jsx         # router; PrivateRoute guards token-protected pages
│       ├── main.jsx
│       └── index.css
└── SERVER/                 # Express + Mongoose backend
    ├── config/database.js  # MongoDB Atlas connection
    ├── middlewares/        # auth (JWT verify + logout cutoff), zod validate
    ├── models/             # user (portfolio holdings, security fields)
    ├── routers/            # auth, userData (portfolio/trading), news
    └── schemas/            # zod login/signup schemas
```

## API endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | no | Create account (zod-validated), returns JWT |
| POST | `/api/auth/login` | no | Verify credentials, returns JWT |
| DELETE | `/api/auth/logout` | yes | Revoke outstanding tokens via `tokenValidAfter` cutoff |
| GET | `/api/user/portfolio` | yes | Current holdings |
| POST | `/api/user/stock/add` | yes | Record a coin purchase in the portfolio |
| POST | `/api/user/stock/remove` | yes | Record a coin sale from the portfolio |
| GET | `/api/news` | no | Proxied GNews crypto articles |
| GET | `/api` | no | Health check |

## Getting started

### Prerequisites

- Node.js
- A MongoDB Atlas cluster
- A GNews API key (https://gnews.io)

### Server

1. `cd SERVER && npm install`
2. Create `.env` in `SERVER/` (gitignored — never commit it):

   ```env
   PORT=8000
   MONGODB_URI=<your Atlas connection string>
   SECRET_KEY=<random long string for signing JWTs>
   GNEWS_API_KEY=<your gnews.io key>
   ```

3. `npm start` — connects to MongoDB Atlas and listens on `PORT`.

### Client

1. `cd CLIENT && npm install`
2. Create `.env` in `CLIENT/`:

   ```env
   VITE_API_URL=http://localhost:8000
   ```

3. `npm run dev` — Vite dev server with hot reload.

Open the Vite URL shown in the terminal and sign up to reach the dashboard.

## Security posture

- `.env` files are gitignored and contain all secrets (Mongo URI, JWT secret, GNews key).
- Passwords are bcrypt-hashed; auth failures return a normalized `401 { success: false, message }` response without leaking internal error details.
- Trade endpoints do not trust client-supplied prices or amounts; the server derives traded quantities itself.
- Logout invalidates outstanding JWTs server-side (`tokenValidAfter`), not just in localStorage.

## Author

Built by Lavkesh — [GitHub](https://github.com/Lavkesh-kumar/CryptoSphere)
