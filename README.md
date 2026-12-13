# Expense Tracker
**How much can I safely spend today?** Most trackers only record the past. This one reserves your bills and savings goal first, then spreads what is left over the rest of the month.

## Features
- Daily safe-to-spend number
- Recurring bills, reserved before they are paid
- CSV bank statement import with preview, duplicate detection and bill matching
- One-click demo with sample data

**Stack:** React, Vite, Express 5, MongoDB (Mongoose), Zod

## Run locally (Node 20.6+)
    cd server && cp .env.example .env && npm install && npm run dev
    cd client && npm install && npm run dev     # second terminal

## Test
    npm test

## Deploy (for example, a Render web service)
- Build command: `npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`
- In Atlas, allow your host's outbound IP addresses under Network Access

More: [architecture, API and decisions](docs/ARCHITECTURE.md)
