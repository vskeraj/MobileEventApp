import { useEffect } from 'react';

import { useAppStore } from '../../../common/store/useAppStore';
import { notificationService } from '../../notifications/services/notificationService';
import { authService } from '../services/authService';

export function useSessionBootstrap() {
  const setSession = useAppStore((state) => state.setSession);
  const setAuthInitializing = useAppStore((state) => state.setAuthInitializing);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const session = await authService.restoreSession();
        if (active) {
          setSession(session);
          if (session) {
            notificationService.registerPushTokenSafely();
          }
        }
      } finally {
        if (active) {
          setAuthInitializing(false);
        }
      }
    }

    void restoreSession();

    return () => {
      active = false;
    };
  }, [setAuthInitializing, setSession]);
}
