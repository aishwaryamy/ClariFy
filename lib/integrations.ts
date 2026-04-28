import { ConnectionProvider, SyncConnection } from '../types/finance';

export const integrationConfig = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  plaidPublicEnv: process.env.EXPO_PUBLIC_PLAID_ENV ?? '',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? '',
};

export function getConnectionReadiness(connection: SyncConnection) {
  if (connection.provider === 'plaid') {
    return Boolean(integrationConfig.apiBaseUrl && integrationConfig.plaidPublicEnv);
  }

  if (connection.provider === 'financekit') {
    return Boolean(integrationConfig.apiBaseUrl);
  }

  return false;
}

export function providerTitle(provider: ConnectionProvider) {
  return provider === 'plaid' ? 'Plaid bank sync' : 'FinanceKit Wallet sync';
}
