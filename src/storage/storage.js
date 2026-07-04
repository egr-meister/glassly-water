// AsyncStorage wrapper. Single key holds the whole app data blob.
// Every read is guarded against empty storage and corrupted JSON.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { buildDefaultData, normalizeData } from './models';

const STORAGE_KEY = 'glassly_water_data_v1';

// Load app data. Always resolves to a valid, normalized object.
export async function loadData() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Empty storage -> first launch defaults.
      return buildDefaultData();
    }
    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (parseError) {
      // Corrupted JSON -> safe fallback.
      return buildDefaultData();
    }
    if (!parsed || typeof parsed !== 'object') {
      return buildDefaultData();
    }
    const normalized = normalizeData(parsed);
    // If a stored blob had no glasses/entries arrays at all, keep the empty
    // arrays but ensure settings exist. On truly first run we use defaults.
    return normalized;
  } catch (error) {
    return buildDefaultData();
  }
}

// Persist app data. Never throws to callers.
export async function saveData(data) {
  try {
    const safe = normalizeData(data);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    return true;
  } catch (error) {
    return false;
  }
}

// Remove everything (full reset). Caller then reloads defaults.
export async function clearAllData() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    return false;
  }
}
