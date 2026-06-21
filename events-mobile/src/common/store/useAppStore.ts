import { create } from 'zustand';

import { AuthSession, User } from '../../modules/auth/models/User';
import { Booking } from '../../modules/bookings/models/Booking';
import { HostedEvent } from '../../modules/events/models/Event';
import { ReminderState } from '../../modules/notifications/models/NotificationModels';

interface AppState {
  session: AuthSession | null;
  hostedEvents: HostedEvent[];
  bookings: Booking[];
  reminders: ReminderState[];
  authInitializing: boolean;
  isAuthenticated: boolean;
  setSession: (session: AuthSession | null) => void;
  setAuthInitializing: (authInitializing: boolean) => void;
  updateUser: (user: User) => void;
  setHostedEvents: (events: HostedEvent[]) => void;
  setBookings: (bookings: Booking[]) => void;
  setReminders: (reminders: ReminderState[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  session: null,
  hostedEvents: [],
  bookings: [],
  reminders: [],
  authInitializing: true,
  isAuthenticated: false,
  setSession: (session) =>
    set({
      session,
      isAuthenticated: Boolean(session),
    }),
  setAuthInitializing: (authInitializing) => set({ authInitializing }),
  updateUser: (user) =>
    set((state) => ({
      session: state.session ? { ...state.session, user } : null,
    })),
  setHostedEvents: (hostedEvents) => set({ hostedEvents }),
  setBookings: (bookings) => set({ bookings }),
  setReminders: (reminders) => set({ reminders }),
}));
