import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Storage } from 'redux-persist';

/**
 * redux-persist storage for the sign-in token. SecureStore (Keychain / Keystore) on native; it isn't
 * available on web, which falls back to localStorage. A storage failure only means signing in again.
 */
export const secureStorage: Storage = {
  getItem: async (key) => {
    try {
      return Platform.OS === 'web' ? localStorage.getItem(key) : await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key, value) => {
    try {
      if (Platform.OS === 'web') localStorage.setItem(key, value);
      else await SecureStore.setItemAsync(key, value);
    } catch {}
  },
  removeItem: async (key) => {
    try {
      if (Platform.OS === 'web') localStorage.removeItem(key);
      else await SecureStore.deleteItemAsync(key);
    } catch {}
  },
};
