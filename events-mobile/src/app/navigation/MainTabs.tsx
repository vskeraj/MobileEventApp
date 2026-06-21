import { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { colors, typography } from '../../common/theme';
import { BookingsScreen } from '../../modules/bookings/views/BookingsScreen';
import { EventsScreen } from '../../modules/events/views/EventsScreen';
import { HomeScreen } from '../../modules/home/views/HomeScreen';
import { ProfileScreen } from '../../modules/profile/views/ProfileScreen';

const Tab = createBottomTabNavigator();

const icons: Record<string, ComponentProps<typeof Ionicons>['name']> = {
  HomeTab: 'home-outline',
  EventsTab: 'calendar-outline',
  BookingsTab: 'ticket-outline',
  ProfileTab: 'person-outline',
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 84,
          paddingTop: 8,
          paddingBottom: 18,
        },
        tabBarLabelStyle: {
          ...typography.caption,
          fontSize: 11,
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="EventsTab" component={EventsScreen} options={{ title: 'Events' }} />
      <Tab.Screen name="BookingsTab" component={BookingsScreen} options={{ title: 'Bookings' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
