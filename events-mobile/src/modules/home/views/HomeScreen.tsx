import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '../../../common/components/Badge';
import { Card } from '../../../common/components/Card';
import { EmptyState } from '../../../common/components/EmptyState';
import { Screen } from '../../../common/components/Screen';
import { SectionHeader } from '../../../common/components/SectionHeader';
import { StatCard } from '../../../common/components/StatCard';
import { ErrorState, LoadingState } from '../../../common/components/StateViews';
import { colors, spacing, typography } from '../../../common/theme';
import { formatEventDate, formatEventTime } from '../../../common/utils/date';
import { useHomeViewModel } from '../viewmodels/useHomeViewModel';

export function HomeScreen() {
  const home = useHomeViewModel();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {home.user?.name}</Text>
        <Text style={styles.copy}>Your event queue is ready for review.</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard label="Hosted events" value={home.stats.hosted} icon="calendar-outline" />
        <StatCard label="Joined events" value={home.stats.joined} icon="checkmark-circle-outline" />
        <StatCard label="Pending approvals" value={home.stats.pendingApprovals} icon="hourglass-outline" />
        <StatCard
          label="Upcoming 7 days"
          value={home.stats.upcomingWithinSevenDays}
          icon="alarm-outline"
        />
      </View>
      {home.loading ? <LoadingState label="Loading dashboard..." /> : null}
      {home.error ? <ErrorState message={home.error} onRetry={home.refresh} /> : null}

      <SectionHeader title="Upcoming events" />
      {home.upcomingEvents.length ? (
        home.upcomingEvents.map((event) => (
          <Card key={`${event.id}-home`} style={styles.rowCard}>
            <Text style={styles.rowTitle}>{'eventTitle' in event ? event.eventTitle : event.title}</Text>
            <Text style={styles.meta}>
              {formatEventDate(event.startsAt)} at {formatEventTime(event.startsAt)} · {event.location}
            </Text>
          </Card>
        ))
      ) : (
        <EmptyState title="No upcoming events" message="Create or join an event to see it here." />
      )}

      <SectionHeader title="Pending host approvals" />
      {home.pendingApprovals.length ? (
        home.pendingApprovals.map((approval) => (
          <Card key={approval.id} style={styles.rowCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.rowTitle}>{approval.name}</Text>
              <Badge label="pending" tone="pending" />
            </View>
            <Text style={styles.meta}>{approval.eventTitle}</Text>
          </Card>
        ))
      ) : (
        <EmptyState title="No approvals waiting" message="New participation requests will appear here." />
      )}

      <SectionHeader title="Reminder preview" />
      {home.reminders.length ? (
        home.reminders.map((reminder) => (
          <Card key={reminder.eventId} style={styles.rowCard}>
            <Text style={styles.rowTitle}>Reminder scheduled</Text>
            <Text style={styles.meta}>{formatEventDate(reminder.scheduledAt)} · {formatEventTime(reminder.scheduledAt)}</Text>
          </Card>
        ))
      ) : (
        <EmptyState title="No reminders set" message="Approved booking reminders will show up here." icon="notifications-outline" />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
  },
  greeting: {
    ...typography.title,
    color: colors.ink,
  },
  copy: {
    ...typography.body,
    color: colors.inkMuted,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
  rowCard: {
    gap: spacing.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowTitle: {
    ...typography.subheading,
    color: colors.ink,
    flex: 1,
  },
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
  },
});
