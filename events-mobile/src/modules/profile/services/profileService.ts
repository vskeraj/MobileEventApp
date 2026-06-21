import { User } from '../../auth/models/User';

export const profileService = {
  updateNotificationPreference(user: User, enabled: boolean): User {
    return {
      ...user,
      notificationsEnabled: enabled,
    };
  },
};
