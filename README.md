# Daily Money Clarity

`Daily Money Clarity` is a React Native + Expo app focused on one job:

Give the user a clear `Safe to spend today` number based on:

- current balance
- bills due before the next paycheck
- savings goals
- an emergency buffer

## What is built right now

- onboarding inputs for income, balance, buffer, and next paycheck
- a home screen with the daily number
- daily spending logging
- bill and savings goal management
- a formula/settings screen
- local persistence with `AsyncStorage`
- a refactored codebase with `components/`, `screens/`, `lib/`, and `types/`
- real bottom-tab navigation
- basic validation and empty states
- a `Connect` tab for bank/Wallet sync readiness
- Supabase schema and auto-sync architecture docs
- Plaid React Native SDK wiring for real Link flow

## Project setup

Run everything from:

```bash
cd "/Users/aishwaryamy/Documents/New project"
```

Install dependencies if needed:

```bash
npm install
```

Start the Expo development server:

```bash
npx expo start --tunnel
```

Then open the app in `Expo Go` on your iPhone for JavaScript-only testing.

Important:

- `Expo Go` cannot run Plaid Link because Plaid uses native code.
- To test `Connect bank`, you must create a native development build.

## Current structure

```text
components/
  LabeledInput.tsx
  MetricCard.tsx
  RowItem.tsx
  TabButton.tsx
lib/
  calculateSafeToSpend.ts
  finance.ts
  storage.ts
  styles.ts
screens/
  ConnectScreen.tsx
  HomeScreen.tsx
  OnboardingScreen.tsx
  PlannerScreen.tsx
  SettingsScreen.tsx
docs/
  architecture.md
supabase/
  schema.sql
types/
  finance.ts
App.tsx
```

## What to test now

1. Open the app in `Expo Go`.
2. Enter onboarding data and continue.
3. Add a bill and a goal.
4. Log spending.
5. Close Expo Go completely and reopen the app.
6. Confirm the data is still there.

## Core formula

```text
safe to spend today =
(current balance - reserved bills - reserved goals - buffer) / days until paycheck
```

Assumptions:

- bills due on or before the next paycheck are reserved immediately
- savings goals are converted into a simple daily reserve
- values are rounded down to stay conservative

## Backend-ready next steps

1. Create a Supabase project and apply [schema.sql](/Users/aishwaryamy/Documents/New%20project/supabase/schema.sql).
2. Copy [.env.example](/Users/aishwaryamy/Documents/New%20project/.env.example) to `.env` and add your real values.
3. Build server endpoints for:
   - `POST /plaid/link-token/create`
   - `POST /plaid/exchange-public-token`
   - `POST /plaid/sync-transactions`
4. Implement recurring bill and paycheck detection jobs.
5. Replace manual balances and transaction entry with synced data where available.

See [architecture.md](/Users/aishwaryamy/Documents/New%20project/docs/architecture.md) for the system plan.

## Plaid testing workflow

1. Keep the backend running:

```bash
cd "/Users/aishwaryamy/Documents/New project/backend"
npm run dev
```

2. Install the Plaid SDK dependencies in the app:

```bash
cd "/Users/aishwaryamy/Documents/New project"
npm install
```

3. Generate native projects:

```bash
npx expo prebuild
```

4. Install Xcode if it is not already installed.

5. Build and run the iOS development build:

```bash
npx expo run:ios
```

6. Open the app from the simulator or installed dev build and use the `Connect` tab.
