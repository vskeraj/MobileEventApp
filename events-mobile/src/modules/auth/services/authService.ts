import { AuthSession } from '../models/User';
import { apiRequest } from '../../../common/api/apiClient';
import { AuthResponseDto } from '../../../common/api/apiTypes';
import { authTokenStore } from '../../../common/api/authTokenStore';
import { mapApiUser } from '../../../common/mappers/apiMappers';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async register(payload: RegisterPayload): Promise<AuthSession> {
    const response = await apiRequest<AuthResponseDto>('/api/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    await authTokenStore.setToken(response.token);
    return { token: response.token, user: mapApiUser(response.user) };
  },

  async login(payload: LoginPayload): Promise<AuthSession> {
    const response = await apiRequest<AuthResponseDto>('/api/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    await authTokenStore.setToken(response.token);
    return { token: response.token, user: mapApiUser(response.user) };
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    await apiRequest<unknown>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    });
    return { message: 'Password reset code was sent if the email exists.' };
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    await apiRequest<unknown>('/api/auth/reset-password', {
      method: 'POST',
      body: { token, password },
      auth: false,
    });
    return { message: 'Password reset. You can sign in now.' };
  },

  async getMe() {
    const user = await apiRequest<AuthResponseDto['user']>('/api/auth/me');
    return mapApiUser(user);
  },

  async restoreSession(): Promise<AuthSession | null> {
    const token = await authTokenStore.getToken();
    if (!token) {
      return null;
    }

    try {
      const user = await this.getMe();
      return { token, user };
    } catch {
      await authTokenStore.clearToken();
      return null;
    }
  },

  async logout() {
    await authTokenStore.clearToken();
  },
};
