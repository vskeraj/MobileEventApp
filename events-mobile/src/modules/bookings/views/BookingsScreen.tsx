import { StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../../../common/components/EmptyState';
import { ErrorState, LoadingState } from '../../../common/components/StateViews';
import { FilterTabs } from '../../../common/components/FilterTabs';
import { Screen } from '../../../common/components/Screen';
import { colors, spacing, typography } from '../../../common/theme';
import { BookingCard } from '../components/BookingCard';
import { BookingStatus } from '../models/Booking';
import { useBookingsViewModel } from '../viewmodels/useBookingsViewModel';

export function BookingsScreen({ navigation }: { navigation: any }) {
  const vm = useBookingsViewModel();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Bookings</Text>
        <Text style={styles.copy}>Track events you requested or were approved to attend.</Text>
      </View>
      <FilterTabs<BookingStatus> options={vm.filters} value={vm.filter} onChange={vm.setFilter} />
      {vm.loading ? <LoadingState label="Loading bookings..." /> : null}
      {vm.error ? <ErrorState message={vm.error} onRetry={vm.refresh} /> : null}
      {!vm.loading && !vm.filteredBookings.length ? (
        <EmptyState title={`No ${vm.filter} bookings`} message="Invite responses will appear in the matching status tab." />
      ) : null}
      {vm.filteredBookings.map((booking) => (
        <BookingCard
          booking={booking}
          key={booking.id}
          onPress={
            booking.status === 'approved'
              ? () => navigation.navigate('BookingDetails', { bookingId: booking.id })
              : undefined
          }
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.ink,
  },
  copy: {
    ...typography.body,
    color: colors.inkMuted,
  },
});
