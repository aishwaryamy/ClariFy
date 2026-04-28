import AsyncStorage from '@react-native-async-storage/async-storage';

import { FinanceState } from '../types/finance';

const STORAGE_KEY = 'daily-money-clarity/state-v1';

export async function loadFinanceState() {
  try {
    const rawValue = await AsyncStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return null;
    }

    return JSON.parse(rawValue) as FinanceState;
  } catch {
    return null;
  }
}

export async function saveFinanceState(state: FinanceState) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return null;
  }
}
