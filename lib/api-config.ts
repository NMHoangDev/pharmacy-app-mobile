import Constants from 'expo-constants';
import { Platform } from 'react-native';

function getExpoHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.developer?.tool ||
    '';

  if (!hostUri || typeof hostUri !== 'string') {
    return null;
  }

  const normalized = hostUri
    .replace(/^exp:\/\//, '')
    .replace(/^http:\/\//, '')
    .replace(/^https:\/\//, '');

  const host = normalized.split(':')[0]?.trim();
  return host || null;
}

export function resolveApiBaseUrl() {
  const explicitUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (explicitUrl) {
    return explicitUrl.replace(/\/$/, '');
  }

  const envHost = process.env.EXPO_PUBLIC_API_HOST?.trim();
  const envPort = process.env.EXPO_PUBLIC_API_PORT?.trim() || '8087';
  if (envHost) {
    return `http://${envHost}:${envPort}`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8087';
  }

  const expoHost = getExpoHost();
  if (expoHost) {
    return `http://${expoHost}:8087`;
  }

  return 'http://localhost:8087';
}

export const API_BASE_URL = resolveApiBaseUrl();
