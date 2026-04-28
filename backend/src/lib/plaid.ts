import { Configuration, CountryCode, PlaidApi, PlaidEnvironments, Products } from 'plaid';

import { env } from '../env';

const plaidEnvironment =
  PlaidEnvironments[env.plaidEnv as keyof typeof PlaidEnvironments] ?? PlaidEnvironments.sandbox;

const config = new Configuration({
  basePath: plaidEnvironment,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': env.plaidClientId,
      'PLAID-SECRET': env.plaidSecret,
    },
  },
});

export const plaidClient = new PlaidApi(config);

export const plaidDefaults = {
  country_codes: [CountryCode.Us],
  products: [Products.Transactions],
  language: 'en',
};
