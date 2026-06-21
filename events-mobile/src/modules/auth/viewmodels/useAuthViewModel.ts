import { useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { notificationService } from '../../notifications/services/notificationService';
import { authService } from '../services/authService';

export function useAuthViewModel() {
  const setSession = useAppStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function run(action: () => Promise<void>) {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await action();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    error,
    success,
    login: (email: string, password: string) =>
      run(async () => {
        const session = await authService.login({ email, password });
        setSession(session);
        notificationService.registerPushTokenSafely();
      }),
    register: (name: string, email: string, password: string) =>
      run(async () => {
        const session = await authService.register({ name, email, password });
        setSession(session);
        notificationService.registerPushTokenSafely();
      }),
    forgotPassword: (email: string) =>
      run(async () => {
        const normalizedEmail = email.trim();
        if (!normalizedEmail) {
          throw new Error('Email is required.');
        }

        const response = await authService.forgotPassword(normalizedEmail);
        setSuccess(response.message);
      }),
    resetPassword: (code: string, password: string, confirmPassword?: string) =>
      run(async () => {
        const normalizedCode = code.trim();
        if (!normalizedCode) {
          throw new Error('Reset code is required.');
        }
        if (!/^\d{6}$/.test(normalizedCode)) {
          throw new Error('Reset code must be exactly 6 digits.');
        }
        if (!password) {
          throw new Error('Password is required.');
        }
        if (confirmPassword !== undefined && password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }

        const response = await authService.resetPassword(normalizedCode, password);
        setSuccess(response.message);
      }),
    logout: () =>
      void authService.logout().finally(() => {
        setSession(null);
      }),
  };
}
