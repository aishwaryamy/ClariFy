import { Router } from 'express';
import {
  AccountsGetRequest,
  ItemPublicTokenExchangeRequest,
  LinkTokenCreateRequest,
  TransactionsSyncRequest,
} from 'plaid';

import { plaidClient, plaidDefaults } from '../lib/plaid';
import { supabaseAdmin } from '../lib/supabase';

const router = Router();
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

const serializeError = (error: unknown) => {
  if (error instanceof Error) {
    const base = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };

    const extraEntries = Object.entries(error).filter(
      ([key]) => !(key in base) && key !== 'stack'
    );

    return {
      ...base,
      ...Object.fromEntries(extraEntries),
    };
  }

  if (typeof error === 'object' && error !== null) {
    return error;
  }

  return { message: String(error) };
};

router.post('/link-token/create', async (_request, response) => {
  try {
    const payload: LinkTokenCreateRequest = {
      user: {
        client_user_id: DEMO_USER_ID,
      },
      client_name: 'Daily Money Clarity',
      ...plaidDefaults,
    };

    const plaidResponse = await plaidClient.linkTokenCreate(payload);

    response.json({
      link_token: plaidResponse.data.link_token,
      expiration: plaidResponse.data.expiration,
    });
  } catch (error) {
    response.status(500).json({
      error: 'failed_to_create_link_token',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.get('/linked-accounts', async (_request, response) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('linked_accounts')
      .select(
        'id, provider, institution_name, account_name, mask, account_type, current_balance, available_balance, last_synced_at'
      )
      .eq('user_id', DEMO_USER_ID)
      .order('institution_name', { ascending: true })
      .order('account_name', { ascending: true });

    if (error) {
      throw error;
    }

    response.json({
      accounts: (data ?? []).map((account) => ({
        id: account.id,
        provider: account.provider,
        institutionName: account.institution_name,
        accountName: account.account_name,
        mask: account.mask ?? '',
        type: account.account_type,
        balance: account.available_balance ?? account.current_balance ?? 0,
        lastSyncedAt: account.last_synced_at,
      })),
    });
  } catch (error) {
    console.error('Linked accounts fetch failed', {
      route: '/plaid/linked-accounts',
      error: serializeError(error),
    });
    response.status(500).json({
      error: 'failed_to_fetch_linked_accounts',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.post('/exchange-public-token', async (request, response) => {
  const { publicToken } = request.body as { publicToken?: string };

  if (!publicToken) {
    response.status(400).json({ error: 'missing_public_token' });
    return;
  }

  try {
    const exchangeRequest: ItemPublicTokenExchangeRequest = {
      public_token: publicToken,
    };

    let exchangeResponse;

    try {
      exchangeResponse = await plaidClient.itemPublicTokenExchange(exchangeRequest);
    } catch (error) {
      console.error('Plaid public token exchange failed', {
        route: '/plaid/exchange-public-token',
        publicTokenPrefix: publicToken.slice(0, 12),
        publicTokenLength: publicToken.length,
        error: serializeError(error),
      });
      throw error;
    }

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    const accountsRequest: AccountsGetRequest = { access_token: accessToken };
    const accountsResponse = await plaidClient.accountsGet(accountsRequest);

    const rows = accountsResponse.data.accounts.map((account) => ({
      user_id: DEMO_USER_ID,
      provider: 'plaid',
      external_account_id: account.account_id,
      institution_name: 'Plaid Sandbox',
      account_name: account.name,
      mask: account.mask ?? '',
      account_type: account.type,
      current_balance: account.balances.current ?? 0,
      available_balance: account.balances.available ?? 0,
      currency_code: account.balances.iso_currency_code ?? 'USD',
      last_synced_at: new Date().toISOString(),
    }));

    const { error } = await supabaseAdmin.from('linked_accounts').upsert(rows, {
      onConflict: 'provider,external_account_id',
    });

    if (error) {
      console.error('Supabase linked_accounts upsert failed', {
        route: '/plaid/exchange-public-token',
        itemId,
        rowCount: rows.length,
        error: serializeError(error),
      });
      throw error;
    }

    response.json({
      itemId,
      accountCount: rows.length,
      accessTokenStored: false,
      note: 'Public token exchange worked. Persist encrypted access tokens in a secure store next.',
    });
  } catch (error) {
    console.error('Public token exchange route failed', {
      route: '/plaid/exchange-public-token',
      error: serializeError(error),
    });
    response.status(500).json({
      error: 'failed_to_exchange_public_token',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

router.post('/sync-transactions', async (request, response) => {
  const { accessToken } = request.body as { accessToken?: string };

  if (!accessToken) {
    response.status(400).json({
      error: 'missing_access_token',
      message: 'Send an accessToken until secure token persistence is added.',
    });
    return;
  }

  try {
    const syncRequest: TransactionsSyncRequest = {
      access_token: accessToken,
    };

    const syncResponse = await plaidClient.transactionsSync(syncRequest);
    const rows = syncResponse.data.added.map((transaction) => ({
      user_id: DEMO_USER_ID,
      provider: 'plaid',
      external_transaction_id: transaction.transaction_id,
      posted_at: transaction.date,
      amount: transaction.amount,
      currency_code: transaction.iso_currency_code ?? 'USD',
      merchant_name: transaction.merchant_name ?? null,
      description: transaction.name,
      category_primary: transaction.personal_finance_category?.primary ?? null,
      category_detailed: transaction.personal_finance_category?.detailed ?? null,
      is_pending: transaction.pending,
      raw_json: transaction,
      linked_account_id: null,
    }));

    if (rows.length) {
      const { error } = await supabaseAdmin.from('transactions').upsert(rows, {
        onConflict: 'provider,external_transaction_id',
      });

      if (error) {
        throw error;
      }
    }

    response.json({
      added: rows.length,
      modified: syncResponse.data.modified.length,
      removed: syncResponse.data.removed.length,
      nextCursor: syncResponse.data.next_cursor,
    });
  } catch (error) {
    response.status(500).json({
      error: 'failed_to_sync_transactions',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export const plaidRouter = router;
