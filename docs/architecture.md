# Auto-Sync Architecture

## Goal

Minimize manual entry and make the app dependable through automatic data collection.

## Data sources

### Plaid

Use Plaid for:

- checking accounts
- savings accounts
- credit cards
- transaction sync

### FinanceKit

Use FinanceKit only for eligible Apple Wallet financial data and only after Apple grants the required entitlement for the bundle ID.

## App flow

1. User taps `Connect bank`.
2. App opens Plaid Link.
3. Backend exchanges the Plaid `public_token` for an `access_token`.
4. Backend syncs accounts and transactions.
5. Backend detects recurring bills and likely paychecks.
6. App fetches normalized accounts, recurring bills, and daily clarity numbers.

## Backend responsibilities

- authenticate users
- store linked accounts
- sync raw transactions
- detect recurring subscriptions and bills
- infer paycheck cadence where safe
- compute daily clarity snapshots

## Keep manual input only for

- savings goals
- emergency buffer
- correcting false recurring-bill detections
- irregular paycheck overrides

## Short-term implementation order

1. Supabase project setup
2. SQL schema from `supabase/schema.sql`
3. backend endpoint for Plaid link token creation
4. backend endpoint for Plaid public token exchange
5. transaction sync job
6. recurring bill detection job
7. app fetch layer
