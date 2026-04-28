import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import {
  create,
  LinkExit,
  LinkIOSPresentationStyle,
  LinkLogLevel,
  LinkSuccess,
  open,
} from 'react-native-plaid-link-sdk';

import { EmptyStateCard } from '../components/EmptyStateCard';
import { RowItem } from '../components/RowItem';
import { createPlaidLinkToken, exchangePlaidPublicToken } from '../lib/api';
import { providerTitle, getConnectionReadiness, integrationConfig } from '../lib/integrations';
import { appStyles } from '../lib/styles';
import { SyncedAccount, SyncConnection } from '../types/finance';

type ConnectScreenProps = {
  connections: SyncConnection[];
  accounts: SyncedAccount[];
};

export function ConnectScreen({ connections, accounts }: ConnectScreenProps) {
  const [loadingConnectionId, setLoadingConnectionId] = useState<string | null>(null);

  async function handleConnect(connection: SyncConnection, ready: boolean) {
    if (!ready) {
      Alert.alert(
        'Configuration missing',
        'Add the backend URL and provider credentials in the environment config first, then wire the server endpoints.'
      );
      return;
    }

    if (connection.provider !== 'plaid') {
      Alert.alert(
        'FinanceKit next',
        'FinanceKit requires Apple entitlement work and native wiring later. Plaid bank sync is the first live connection path.'
      );
      return;
    }

    try {
      setLoadingConnectionId(connection.id);
      const result = await createPlaidLinkToken();

      create({
        token: result.link_token,
        noLoadingState: false,
        logLevel: LinkLogLevel.ERROR,
      });

      open({
        logLevel: LinkLogLevel.ERROR,
        iOSPresentationStyle: LinkIOSPresentationStyle.MODAL,
        onSuccess: async (success: LinkSuccess) => {
          try {
            const exchangeResult = await exchangePlaidPublicToken(success.publicToken);

            Alert.alert(
              'Bank connected',
              `Item linked successfully.\n\nAccounts found: ${exchangeResult.accountCount}\nItem ID: ${exchangeResult.itemId}\n\nNext step: fetch linked accounts from Supabase and display them in this screen.`
            );
          } catch (error) {
            Alert.alert(
              'Link succeeded but exchange failed',
              error instanceof Error ? error.message : 'Unknown error'
            );
          }
        },
        onExit: (linkExit: LinkExit) => {
          if (linkExit.error) {
            Alert.alert(
              'Plaid exited with an error',
              linkExit.error.displayMessage ?? linkExit.error.errorMessage ?? 'Unknown Plaid error'
            );
          }
        },
      });
    } catch (error) {
      Alert.alert(
        'Failed to create link token',
        error instanceof Error ? error.message : 'Unknown error'
      );
    } finally {
      setLoadingConnectionId(null);
    }
  }

  return (
    <ScrollView style={appStyles.page} contentContainerStyle={appStyles.pageContent}>
      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Connect accounts</Text>
        <Text style={appStyles.sectionCopy}>
          This is the product-critical step. Real retention comes from automatic balances,
          transactions, and recurring-bill detection, not manual daily entry.
        </Text>
        <Text style={appStyles.inlineValue}>
          Plaid Link requires a native development build. It will not open inside Expo Go.
        </Text>
      </View>

      {connections.map((connection) => {
        const ready = getConnectionReadiness(connection);

        return (
          <View key={connection.id} style={appStyles.card}>
            <Text style={appStyles.sectionTitle}>{providerTitle(connection.provider)}</Text>
            <Text style={appStyles.sectionCopy}>{connection.note}</Text>
            <Text style={appStyles.inlineValue}>
              Status: {ready ? 'config present, backend wiring next' : 'needs backend setup'}
            </Text>
            <Pressable
              style={appStyles.primaryButton}
              onPress={() => void handleConnect(connection, ready)}
            >
              <Text style={appStyles.primaryButtonText}>
                {loadingConnectionId === connection.id
                  ? 'Connecting...'
                  : `Connect ${connection.label}`}
              </Text>
            </Pressable>
          </View>
        );
      })}

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Synced accounts</Text>
        {accounts.length ? (
          accounts.map((account) => (
            <RowItem
              key={account.id}
              title={account.accountName}
              subtitle={`${account.institutionName} • ${account.mask}`}
              value={account.type}
            />
          ))
        ) : (
          <EmptyStateCard
            title="No synced accounts yet"
            body="Once the backend is wired, linked accounts should appear here and feed balances, transactions, and recurring bill detection automatically."
          />
        )}
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Environment readiness</Text>
        <Text style={appStyles.inlineValue}>
          API base URL: {integrationConfig.apiBaseUrl ? 'set' : 'missing'}
        </Text>
        <Text style={appStyles.inlineValue}>
          Supabase URL: {integrationConfig.supabaseUrl ? 'set' : 'missing'}
        </Text>
        <Text style={appStyles.inlineValue}>
          Supabase anon key: {integrationConfig.supabaseAnonKey ? 'set' : 'missing'}
        </Text>
        <Text style={appStyles.inlineValue}>
          Plaid env: {integrationConfig.plaidPublicEnv ? 'set' : 'missing'}
        </Text>
      </View>
    </ScrollView>
  );
}
