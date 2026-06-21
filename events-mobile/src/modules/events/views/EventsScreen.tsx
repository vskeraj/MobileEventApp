import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { EmptyState } from '../../../common/components/EmptyState';
import { ErrorState, LoadingState } from '../../../common/components/StateViews';
import { Screen } from '../../../common/components/Screen';
import { colors, spacing, typography } from '../../../common/theme';
import { EventCard } from '../components/EventCard';
import { useEventsViewModel } from '../viewmodels/useEventsViewModel';

export function EventsScreen({ navigation }: { navigation: any }) {
  const vm = useEventsViewModel();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Hosted events</Text>
          <Text style={styles.copy}>Manage invites, attendance requests, and event details.</Text>
        </View>
        <AppButton
          label="Create"
          onPress={() => navigation.navigate('EventForm')}
          icon="add-outline"
          style={styles.createButton}
        />
      </View>
      {vm.loading ? <LoadingState label="Loading hosted events..." /> : null}
      {vm.error ? <ErrorState message={vm.error} onRetry={vm.refresh} /> : null}
      {!vm.loading && !vm.error && !vm.events.length ? (
        <EmptyState title="No hosted events" message="Create your first event to start collecting requests." />
      ) : null}
      {vm.events.map((event) => (
        <EventCard
          event={event}
          key={event.id}
          onPress={() => navigation.navigate('ManageEvent', { eventId: event.id })}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titleBlock: {
    flex: 1,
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
  createButton: {
    minWidth: 112,
  },
});
