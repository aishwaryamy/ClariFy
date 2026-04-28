# Daily Money Clarity Web

This folder adds a browser-first frontend without removing the existing Expo mobile prototype or the backend.

## Run it

1. Copy `web/.env.example` to `web/.env` and set `VITE_API_BASE_URL` to your running backend.
2. Install dependencies:

```bash
cd "/Users/aishwaryamy/Documents/daily-money-clarity/web"
npm install
```

3. Start the frontend:

```bash
npm run dev
```

4. Keep the backend running separately:

```bash
cd "/Users/aishwaryamy/Documents/daily-money-clarity/backend"
npm run dev
```

## What it includes

- onboarding flow
- safe-to-spend dashboard
- planner for bills and savings goals
- browser Plaid Link flow
- linked-accounts fetch from Supabase through the existing backend
- local browser persistence with `localStorage`

## Current constraints

- still uses the demo UUID path already present in the backend
- linked accounts are fetched from the backend, but authenticated multi-user support is not implemented yet
- FinanceKit remains roadmap-only for the web product
