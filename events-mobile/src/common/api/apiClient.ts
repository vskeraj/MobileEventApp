import { authTokenStore } from './authTokenStore';
import { ApiEnvelope } from './apiTypes';
import { useAppStore } from '../store/useAppStore';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: object;
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, auth = true }: ApiRequestOptions = {},
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      'Missing EXPO_PUBLIC_API_BASE_URL. Set it to your backend URL, for example http://192.168.1.20:3000.',
      0,
    );
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = await authTokenStore.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let envelope: ApiEnvelope<T> | undefined;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError('Backend returned an invalid JSON response.', response.status);
  }

  if (!response.ok || !envelope.success) {
    const message = envelope?.success === false ? envelope.message : 'Request failed.';
    if (response.status === 401) {
      await authTokenStore.clearToken();
      useAppStore.getState().setSession(null);
    }
    throw new ApiError(message, response.status);
  }

  return envelope.data;
}
