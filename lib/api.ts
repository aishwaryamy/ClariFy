import { integrationConfig } from './integrations';

export type LinkTokenResponse = {
  link_token: string;
  expiration: string;
};

export type ExchangePublicTokenResponse = {
  itemId: string;
  accountCount: number;
  accessTokenStored: boolean;
  note: string;
};

export async function createPlaidLinkToken() {
  const response = await fetch(`${integrationConfig.apiBaseUrl}/plaid/link-token/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to create Plaid link token');
  }

  return (await response.json()) as LinkTokenResponse;
}

export async function exchangePlaidPublicToken(publicToken: string) {
  const response = await fetch(`${integrationConfig.apiBaseUrl}/plaid/exchange-public-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      publicToken,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to exchange Plaid public token');
  }

  return (await response.json()) as ExchangePublicTokenResponse;
}
