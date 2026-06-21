import { useState } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { authService } from '../../auth/services/authService';
import { notificationService } from '../../notifications/services/notificationService';

export function useProfileViewModel() {
  const session = useAppStore((state) => state.session);
  const updateUser = useAppStore((state) => state.updateUser);
  const setSession = useAppStore((state) => state.setSession);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function toggleNotifications(enabled: boolean) {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (enabled) {
        const registration = await notificationService.registerPushToken();
        if (!registration.registered) {
          setError(registration.reason ?? 'Unable to register push token.');
          return;
        }
      }
      const user = {
        ...session!.user,
        notificationsEnabled: enabled,
      };
      updateUser(user);
      setSuccess(enabled ? 'Push token registered.' : 'Notifications paused locally.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to update preference.');
    } finally {
      setLoading(false);
    }
  }

  return {
    user: session?.user,
    loading,
    error,
    success,
    toggleNotifications,
    logout: () => void authService.logout().finally(() => setSession(null)),
  };
}
