# Expense Tracker
Answers one question: how much can I safely spend today?

## Run the API (Node 20.6+)
    cd server
    cp .env.example .env    # add your Atlas URI and a secret
    npm install
    npm run dev

## API
| Method | Path | Body |
|---|---|---|
| POST | /api/auth/register | email, password |
| POST | /api/auth/login | email, password |
| POST | /api/auth/logout | |
| GET | /api/auth/me | |

## Decisions
- JWT in an httpOnly, SameSite=Lax cookie, so page scripts cannot read it.
- Money is stored as integer minor units to avoid float errors.
- `app.js` is separate from `server.js` so tests can import the app.

## Run the client (second terminal)
    cd client && npm install && npm run dev

## Transactions API (signed in)
`GET /api/transactions?page=1`, `POST /api/transactions`, `PATCH` and `DELETE /api/transactions/:id`
