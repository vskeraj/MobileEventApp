import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Badge } from '../../../common/components/Badge';
import { Card } from '../../../common/components/Card';
import { colors, spacing, typography } from '../../../common/theme';
import { formatEventDate, formatEventTime } from '../../../common/utils/date';
import { HostedEvent } from '../models/Event';
import { getAttendeeCounts } from '../viewmodels/useEventsViewModel';

interface EventCardProps {
  event: HostedEvent;
  onPress: () => void;
}

export function EventCard({ event, onPress }: EventCardProps) {
  const counts = getAttendeeCounts(event);

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>{event.title}</Text>
          <Badge label={event.inviteLink?.isActive ? 'Invite active' : 'No invite'} tone="active" />
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {event.description}
        </Text>
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.inkMuted} />
          <Text style={styles.meta}>
            {formatEventDate(event.startsAt)} at {formatEventTime(event.startsAt)}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={16} color={colors.inkMuted} />
          <Text style={styles.meta}>{event.location}</Text>
        </View>
        <View style={styles.counts}>
          <Text style={styles.count}>{counts.pending} pending</Text>
          <Text style={styles.count}>{counts.approved} approved</Text>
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
    gap: spacing.sm,
  },
  title: {
    ...typography.subheading,
    color: colors.ink,
  },
  description: {
    ...typography.body,
    color: colors.inkMuted,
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
  counts: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  count: {
    ...typography.caption,
    color: colors.primaryDark,
  },
});
