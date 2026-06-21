import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoadingState } from '../../common/components/StateViews';
import { Screen } from '../../common/components/Screen';
import { useAppStore } from '../../common/store/useAppStore';
import { colors } from '../../common/theme';
import { BookingDetailsScreen } from '../../modules/bookings/views/BookingDetailsScreen';
import { useSessionBootstrap } from '../../modules/auth/viewmodels/useSessionBootstrap';
import { EventFormScreen } from '../../modules/events/views/EventFormScreen';
import { ManageEventScreen } from '../../modules/events/views/ManageEventScreen';
import { InviteScreen } from '../../modules/invite/views/InviteScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  useSessionBootstrap();
  const authInitializing = useAppStore((state) => state.authInitializing);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);

  if (authInitializing) {
    return (
      <Screen scroll={false}>
        <LoadingState label="Restoring session..." />
      </Screen>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
      }}
    >
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="EventForm" component={EventFormScreen} options={{ title: 'Event' }} />
          <Stack.Screen name="ManageEvent" component={ManageEventScreen} options={{ title: 'Manage event' }} />
          <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} options={{ title: 'Booking' }} />
          <Stack.Screen name="Invite" component={InviteScreen} options={{ title: 'Invite' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
          <Stack.Screen name="Invite" component={InviteScreen} options={{ title: 'Invite' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
