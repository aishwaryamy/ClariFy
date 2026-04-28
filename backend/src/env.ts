import 'dotenv/config';

type RequiredEnvKey =
  | 'PLAID_CLIENT_ID'
  | 'PLAID_SECRET'
  | 'PLAID_ENV'
  | 'SUPABASE_URL'
  | 'SUPABASE_SERVICE_ROLE_KEY';

function getRequiredEnv(key: RequiredEnvKey) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  plaidClientId: getRequiredEnv('PLAID_CLIENT_ID'),
  plaidSecret: getRequiredEnv('PLAID_SECRET'),
  plaidEnv: getRequiredEnv('PLAID_ENV'),
  supabaseUrl: getRequiredEnv('SUPABASE_URL'),
  supabaseServiceRoleKey: getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
};
