import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { calculateSafeToSpend } from './lib/calculateSafeToSpend';
import { defaultFinanceState, formatCurrency, toAmount } from './lib/finance';
import { appStyles } from './lib/styles';
import { loadFinanceState, saveFinanceState } from './lib/storage';
import { HomeScreen } from './screens/HomeScreen';
import { ConnectScreen } from './screens/ConnectScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { PlannerScreen } from './screens/PlannerScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { Bill, FinanceState, Goal } from './types/finance';

const Tab = createBottomTabNavigator();

export default function App() {
  const [state, setState] = useState<FinanceState>(defaultFinanceState);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      const storedState = await loadFinanceState();

      if (!isMounted) {
        return;
      }

      if (storedState) {
        setState(storedState);
      }

      setIsHydrated(true);
    }

    hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void saveFinanceState(state);
  }, [isHydrated, state]);

  const summary = useMemo(() => calculateSafeToSpend(state), [state]);

  function updateProfile<K extends keyof FinanceState['profile']>(
    key: K,
    value: FinanceState['profile'][K]
  ) {
    setState((current) => ({
      ...current,
      profile: {
        ...current.profile,
        [key]: value,
      },
    }));
  }

  function finishOnboarding() {
    updateProfile('isOnboarded', true);
  }

  function addBill(bill: Omit<Bill, 'id'>) {
    setState((current) => ({
      ...current,
      bills: [
        ...current.bills,
        {
          ...bill,
          id: `bill-${Date.now()}`,
        },
      ],
    }));
  }

  function addGoal(goal: Omit<Goal, 'id'>) {
    setState((current) => ({
      ...current,
      goals: [
        ...current.goals,
        {
          ...goal,
          id: `goal-${Date.now()}`,
        },
      ],
    }));
  }

  function logSpend(amount: number) {
    setState((current) => ({
      ...current,
      profile: {
        ...current.profile,
        currentBalance: String(Math.max(0, toAmount(current.profile.currentBalance) - amount)),
      },
    }));
  }

  return (
    <SafeAreaView style={appStyles.safeArea}>
      <StatusBar style="dark" />
      {!isHydrated ? (
        <ScrollView contentContainerStyle={appStyles.screen}>
          <View style={appStyles.heroCard}>
            <Text style={appStyles.eyebrow}>Daily Money Clarity</Text>
            <Text style={appStyles.heroTitle}>Know what you can safely spend today.</Text>
            <Text style={appStyles.heroCopy}>
              A calm daily number based on your balance, bills, goals, and paycheck timing.
            </Text>
          </View>
          <View style={appStyles.card}>
            <Text style={appStyles.sectionTitle}>Loading your money plan...</Text>
            <Text style={appStyles.sectionCopy}>
              Pulling your last saved numbers back into the app.
            </Text>
          </View>
        </ScrollView>
      ) : null}

      {isHydrated && !state.profile.isOnboarded ? (
        <ScrollView contentContainerStyle={appStyles.screen}>
          <View style={appStyles.heroCard}>
            <Text style={appStyles.eyebrow}>Daily Money Clarity</Text>
            <Text style={appStyles.heroTitle}>Know what you can safely spend today.</Text>
            <Text style={appStyles.heroCopy}>
              A calm daily number based on your balance, bills, goals, and paycheck timing.
            </Text>
          </View>
          <OnboardingScreen
            profile={state.profile}
            onChangeProfile={updateProfile}
            onFinish={finishOnboarding}
          />
        </ScrollView>
      ) : null}

      {isHydrated && state.profile.isOnboarded ? (
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarActiveTintColor: '#16302b',
              tabBarInactiveTintColor: '#748379',
              tabBarStyle: {
                backgroundColor: '#fffdf8',
                borderTopColor: '#e6dece',
              },
            }}
          >
            <Tab.Screen name="Home">
              {() => (
                <HomeScreen
                  balance={state.profile.currentBalance}
                  nextPaycheck={state.profile.nextPaycheck}
                  bills={state.bills}
                  summary={summary}
                  onLogSpend={logSpend}
                />
              )}
            </Tab.Screen>
            <Tab.Screen name="Planner">
              {() => (
                <PlannerScreen
                  bills={state.bills}
                  goals={state.goals}
                  onAddBill={addBill}
                  onAddGoal={addGoal}
                />
              )}
            </Tab.Screen>
            <Tab.Screen name="Connect">
              {() => (
                <ConnectScreen
                  connections={state.syncConnections}
                  accounts={state.syncedAccounts}
                />
              )}
            </Tab.Screen>
            <Tab.Screen name="Settings">
              {() => (
                <SettingsScreen
                  profile={state.profile}
                  reservedForBills={summary.reservedForBills}
                  reservedForGoals={summary.reservedForGoals}
                  currentDailyNumber={summary.safeToSpend}
                  onChangeProfile={updateProfile}
                />
              )}
            </Tab.Screen>
          </Tab.Navigator>
        </NavigationContainer>
      ) : null}
    </SafeAreaView>
  );
}
