import { ReminderState } from '../models/NotificationModels';
import { apiRequest } from '../../../common/api/apiClient';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  async configureNotificationBehavior(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
  },

  async registerPushToken(): Promise<{ token: string | null; registered: boolean; reason?: string }> {
    const permission = await ensureNotificationPermission();
    if (!permission) {
      return {
        token: null,
        registered: false,
        reason: 'Notification permission was not granted.',
      };
    }

    const projectId = getExpoProjectId();
    if (!projectId) {
      return {
        token: null,
        registered: false,
        reason: 'Expo project ID is not configured.',
      };
    }

    const pushToken = await Notifications.getExpoPushTokenAsync({ projectId });
    const expoPushToken = pushToken.data;
    await apiRequest<unknown>('/api/notifications/register-token', {
      method: 'POST',
      body: { expoPushToken },
    });
    return { token: expoPushToken, registered: true };
  },

  registerPushTokenSafely(): void {
    void this.registerPushToken().catch((caught) => {
      console.warn('Unable to register push token.', caught);
    });
  },

  async scheduleEventReminder(eventId: string, startsAt: string): Promise<ReminderState> {
    const permission = await ensureNotificationPermission();
    if (!permission) {
      throw new Error('Notification permission is required to schedule a local reminder.');
    }

    const eventDate = new Date(startsAt);
    if (eventDate.getTime() <= Date.now()) {
      throw new Error('Cannot schedule a reminder for a past event.');
    }

    const scheduledDate = new Date(eventDate.getTime() - 2 * 60 * 60 * 1000);
    const triggerDate =
      scheduledDate.getTime() > Date.now()
        ? scheduledDate
        : new Date(Date.now() + 5000);
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Event reminder',
        body: 'Your approved event starts soon.',
        data: { eventId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });

    return {
      eventId,
      scheduledAt: triggerDate.toISOString(),
      enabled: true,
      notificationId,
    };
  },

  async cancelEventReminder(eventId: string, notificationId?: string): Promise<{ eventId: string }> {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    }
    return { eventId };
  },

  async sendEventReminder(eventId: string): Promise<{ eventId: string }> {
    await apiRequest<unknown>('/api/notifications/send-event-reminder', {
      method: 'POST',
      body: { eventId },
    });
    return { eventId };
  },
};

async function ensureNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function getExpoProjectId() {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  return typeof projectId === 'string' ? projectId : undefined;
}
