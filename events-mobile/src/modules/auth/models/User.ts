export interface User {
  id: string;
  name: string;
  email: string;
  role: 'host' | 'attendee';
  notificationsEnabled: boolean;
}

export interface AuthSession {
  token: string;
  user: User;
}
