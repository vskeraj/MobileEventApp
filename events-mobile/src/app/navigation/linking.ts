import * as Linking from 'expo-linking';
import { LinkingOptions } from '@react-navigation/native';

export const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  prefixes: [Linking.createURL('/'), 'app://', 'https://your-domain.com'],
  config: {
    screens: {
      Auth: {
        screens: {
          Login: 'login',
          Register: 'register',
          ForgotPassword: 'forgot-password',
          ResetPassword: 'reset-password',
        },
      },
      Main: {
        screens: {
          HomeTab: 'home',
          EventsTab: 'events',
          BookingsTab: 'bookings',
          ProfileTab: 'profile',
        },
      },
      EventForm: 'events/form/:eventId?',
      ManageEvent: 'events/:eventId/manage',
      BookingDetails: 'bookings/:bookingId',
      Invite: 'invite/:code',
    },
  },
};
