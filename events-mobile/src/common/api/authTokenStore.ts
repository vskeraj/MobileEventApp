import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'events_app_auth_token';
let memoryToken: string | null = null;

async function canUseSecureStore() {
  if (Platform.OS === 'web') {
    return false;
  }

  return SecureStore.isAvailableAsync();
}

export const authTokenStore = {
  async getToken() {
    if (await canUseSecureStore()) {
      return SecureStore.getItemAsync(TOKEN_KEY);
    }

    return memoryToken;
  },

  async setToken(token: string) {
    memoryToken = token;
    if (await canUseSecureStore()) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
  },

  async clearToken() {
    memoryToken = null;
    if (await canUseSecureStore()) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  },
};
