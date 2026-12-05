import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Автоматическое определение IP компьютера
const hostUri =
  Constants.expoConfig?.hostUri ||
  Constants.expoGoConfig?.debuggerHost ||
  '';

const host = hostUri
  .replace(/^[a-z]+:\/\//i, '')
  .split(':')[0];

// Адрес Backend
export const SERVER_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Platform.OS === 'web'
    ? 'http://127.0.0.1:5000'
    : `http://${host || '127.0.0.1'}:5000`);

export const API_URL = `${SERVER_URL}/api`;

console.log('[Skin First] SERVER_URL:', SERVER_URL);
console.log('[Skin First] API_URL:', API_URL);
console.log('[Skin First] Platform:', Platform.OS);

type RequestOptions = RequestInit & {
  token?: string;
};

// Обработка фотографий врачей
export function resolveImageUrl(
  image: string | null
): string | null {
  if (!image) return null;

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (image.startsWith('/images/doctors/')) {
    return `${SERVER_URL}${image}`;
  }

  return null;
}

// Общая функция запросов к серверу
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { token, ...requestOptions } = options;

  const headers = new Headers(
    requestOptions.headers
  );

  headers.set(
    'Content-Type',
    'application/json'
  );

  if (token) {
    headers.set(
      'Authorization',
      `Bearer ${token}`
    );
  }

  const url = `${API_URL}${endpoint}`;

  let response: Response;

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    console.log('[API Request]', url);

    response = await fetch(url, {
      ...requestOptions,
      headers,
      signal: requestOptions.signal ?? controller.signal,
    });

  } catch (error) {
    console.error('[API Connection Error]', url, error);

    throw new Error(
      'Unable to connect to server'
    );

  } finally {
    clearTimeout(timeout);
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || 'Request failed'
    );
  }

  return data as T;
}