import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Badge } from '../../../common/components/Badge';
import { Card } from '../../../common/components/Card';
import { colors, spacing, typography } from '../../../common/theme';
import { formatEventDate, formatEventTime } from '../../../common/utils/date';
import { Booking } from '../models/Booking';

interface BookingCardProps {
  booking: Booking;
  onPress?: () => void;
}

export function BookingCard({ booking, onPress }: BookingCardProps) {
  return (
    <Pressable disabled={!onPress} onPress={onPress}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>{booking.eventTitle}</Text>
          <Badge label={booking.status} tone={booking.status} />
        </View>
        <Text style={styles.host}>Hosted by {booking.hostName}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={16} color={colors.inkMuted} />
          <Text style={styles.meta}>
            {formatEventDate(booking.startsAt)} at {formatEventTime(booking.startsAt)}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={16} color={colors.inkMuted} />
          <Text style={styles.meta}>{booking.location}</Text>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    ...typography.subheading,
    color: colors.ink,
    flex: 1,
  },
  host: {
    ...typography.caption,
    color: colors.primary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
    flex: 1,
  },
});
