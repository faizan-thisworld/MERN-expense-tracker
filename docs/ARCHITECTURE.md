# Architecture

    React (Vite)  ->  /api  ->  Express: auth, validation, routes  ->  MongoDB

| Path | Holds |
|---|---|
| `server/src/routes` | HTTP handlers |
| `server/src/models` | Mongoose schemas |
| `server/src/lib` | safe-to-spend calculation, demo data |
| `client/src` | components, `api.js` (all requests), `statement.js` (CSV parsing) |

## Calculation
    available = income - savings goal - unpaid bills - spent + spent today
    safe today = floor(available / days left) - spent today

Bill payments are excluded from "spent today", as that money was already reserved.
Income is the monthly figure plus non-salary income entries.

## API
All routes except register, login, logout and demo need the session cookie.

| Route | Purpose |
|---|---|
| `POST /api/auth/register`, `login`, `logout`, `demo` | sessions |
| `GET /api/auth/me` | current user |
| `GET, POST /api/transactions`; `PATCH, DELETE /:id` | transactions (paged) |
| `POST /api/bills`; `POST /:id/pay`; `DELETE /:id` | recurring bills |
| `PUT /api/settings` | income and savings goal |
| `GET /api/dashboard?today=YYYY-MM-DD` | the number, bills, categories |
| `POST /api/import/preview`, `POST /api/import` | CSV import |

## Decisions
- **Integer minor units:** no floating point errors in stored money.
- **httpOnly SameSite cookie:** scripts cannot read the token.
- **`userId` in data queries:** users cannot reach each other's records.
- **Client sends the date:** the server's timezone does not matter.
- **Import fingerprint** (date, type, amount, note, occurrence): re-imports add nothing.
- **One server in production:** same origin, so no CORS setup.

## Known limits
- A bill stores only the latest paid month, not a payment history.
- Overlapping statements with reworded descriptions can import twice.
- Imports are limited to 500 rows, and dates are read day first.
- Tests cover the calculation and parsing, not the API routes.
