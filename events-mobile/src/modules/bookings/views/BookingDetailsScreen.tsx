import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Badge } from '../../../common/components/Badge';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { colors, spacing, typography } from '../../../common/theme';
import { formatEventDate, formatEventTime } from '../../../common/utils/date';
import { useReminderViewModel } from '../../notifications/viewmodels/useReminderViewModel';
import { useBookingDetailsViewModel } from '../viewmodels/useBookingsViewModel';

export function BookingDetailsScreen({ route }: { route: any }) {
  const bookingId = route.params.bookingId as string;
  const vm = useBookingDetailsViewModel(bookingId);
  const booking = vm.booking;
  const reminder = useReminderViewModel(
    booking?.eventId ?? '',
    booking?.startsAt ?? new Date().toISOString(),
  );

  if (!booking) {
    return (
      <Screen>
        <Text style={styles.title}>Booking not found</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Badge label={booking.status} tone={booking.status} />
        <Text style={styles.title}>{booking.eventTitle}</Text>
        <Text style={styles.copy}>Hosted by {booking.hostName}</Text>
      </View>
      <Card style={styles.card}>
        <Text style={styles.description}>{booking.description}</Text>
        <Text style={styles.meta}>
          {formatEventDate(booking.startsAt)} at {formatEventTime(booking.startsAt)}
        </Text>
        <Text style={styles.meta}>{booking.location}</Text>
      </Card>
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Local reminder</Text>
        <Text style={styles.meta}>
          {reminder.reminder
            ? `Scheduled for ${formatEventDate(reminder.reminder.scheduledAt)} at ${formatEventTime(reminder.reminder.scheduledAt)} on this device.`
            : 'Schedule a personal reminder on this device 2 hours before the event.'}
        </Text>
        <AppButton
          label={reminder.reminder ? 'Cancel local reminder' : 'Schedule local reminder'}
          loading={reminder.loading}
          onPress={() => void reminder.toggleReminder()}
          variant="secondary"
          icon="notifications-outline"
        />
        {reminder.error ? <Text style={styles.error}>{reminder.error}</Text> : null}
        {reminder.success ? <Text style={styles.success}>{reminder.success}</Text> : null}
      </Card>
      {booking.status === 'approved' ? (
        <AppButton
          label="Cancel participation"
          loading={vm.loading}
          onPress={() => void vm.cancelParticipation()}
          variant="danger"
          icon="close-circle-outline"
        />
      ) : null}
      {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
      {vm.success ? <Text style={styles.success}>{vm.success}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.ink,
  },
  copy: {
    ...typography.body,
    color: colors.inkMuted,
  },
  card: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.subheading,
    color: colors.ink,
  },
  description: {
    ...typography.body,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
  success: {
    ...typography.caption,
    color: colors.success,
  },
});
