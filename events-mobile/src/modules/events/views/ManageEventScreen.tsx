import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';

import { AppButton } from '../../../common/components/AppButton';
import { Badge } from '../../../common/components/Badge';
import { Card } from '../../../common/components/Card';
import { EmptyState } from '../../../common/components/EmptyState';
import { Screen } from '../../../common/components/Screen';
import { SectionHeader } from '../../../common/components/SectionHeader';
import { ErrorState, LoadingState } from '../../../common/components/StateViews';
import { colors, spacing, typography } from '../../../common/theme';
import { formatEventDate, formatEventTime } from '../../../common/utils/date';
import { Participant } from '../models/Event';
import { useManageEventViewModel } from '../viewmodels/useManageEventViewModel';

export function ManageEventScreen({ navigation, route }: { navigation: any; route: any }) {
  const eventId = route.params.eventId as string;
  const vm = useManageEventViewModel(eventId);

  async function copyLink() {
    if (vm.event?.inviteLink?.url) {
      await Clipboard.setStringAsync(vm.event.inviteLink.url);
    }
  }

  async function shareLink() {
    if (vm.event?.inviteLink?.url) {
      await Share.share({ message: vm.event.inviteLink.url });
    }
  }

  function confirmDelete() {
    Alert.alert('Delete event?', 'This removes the hosted event for everyone with access.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void vm.deleteEvent().then((deleted) => {
            if (deleted) {
              navigation.goBack();
            }
          });
        },
      },
    ]);
  }

  if (vm.loading) {
    return (
      <Screen>
        <LoadingState label="Loading event..." />
      </Screen>
    );
  }

  if (!vm.event) {
    return (
      <Screen>
        <ErrorState message={vm.error || 'Event not found.'} onRetry={vm.refresh} />
      </Screen>
    );
  }

  const inviteUrl = vm.event.inviteLink?.url;

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>{vm.event.title}</Text>
        <Text style={styles.meta}>
          {formatEventDate(vm.event.startsAt)} at {formatEventTime(vm.event.startsAt)} · {vm.event.location}
        </Text>
      </View>

      <Card style={styles.infoCard}>
        <Text style={styles.description}>{vm.event.description}</Text>
        <View style={styles.iconRow}>
          <Ionicons name="person-outline" size={18} color={colors.primary} />
          <Text style={styles.meta}>Hosted by {vm.event.hostName}</Text>
        </View>
        <AppButton
          label="Send reminder"
          loading={vm.actionLoading === 'send-reminder'}
          onPress={() => void vm.sendReminder()}
          variant="secondary"
          icon="notifications-outline"
        />
      </Card>

      <SectionHeader title="Invite link" />
      <Card style={styles.infoCard}>
        {inviteUrl ? (
          <>
            <Badge label="active" tone="active" />
            <Text style={styles.link}>{inviteUrl}</Text>
            <View style={styles.actionsRow}>
              <AppButton label="Copy" onPress={() => void copyLink()} variant="secondary" icon="copy-outline" style={styles.smallAction} />
              <AppButton label="Share" onPress={() => void shareLink()} variant="ghost" icon="share-outline" style={styles.smallAction} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.meta}>Create an invite link before sending this event to guests.</Text>
            <AppButton
              label="Generate invite"
              loading={vm.actionLoading === 'invite'}
              onPress={() => void vm.createInvite()}
              icon="link-outline"
            />
          </>
        )}
        {vm.success ? <Text style={styles.success}>{vm.success}</Text> : null}
        {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
      </Card>

      <ParticipantSection
        title="Pending attendees"
        participants={vm.groupedParticipants.pending}
        actionLoading={vm.actionLoading}
        onApprove={(id) => void vm.updateParticipant(id, 'approved')}
        onReject={(id) => void vm.updateParticipant(id, 'rejected')}
      />
      <ParticipantSection title="Approved attendees" participants={vm.groupedParticipants.approved} />
      <ParticipantSection title="Rejected attendees" participants={vm.groupedParticipants.rejected} />

      <View style={styles.actionsRow}>
        <AppButton
          label="Edit"
          onPress={() => navigation.navigate('EventForm', { eventId })}
          variant="secondary"
          icon="create-outline"
          style={styles.smallAction}
        />
        <AppButton
          label="Delete"
          loading={vm.actionLoading === 'delete'}
          onPress={confirmDelete}
          variant="danger"
          icon="trash-outline"
          style={styles.smallAction}
        />
      </View>
    </Screen>
  );
}

function ParticipantSection({
  title,
  participants,
  actionLoading,
  onApprove,
  onReject,
}: {
  title: string;
  participants: Participant[];
  actionLoading?: string;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}) {
  return (
    <>
      <SectionHeader title={title} />
      {participants.length ? (
        participants.map((participant) => (
          <Card key={participant.id} style={styles.participantCard}>
            <View style={styles.participantHeader}>
              <View style={styles.participantCopy}>
                <Text style={styles.participantName}>{participant.name}</Text>
                <Text style={styles.meta}>{participant.email}</Text>
              </View>
              <Badge label={participant.status} tone={participant.status} />
            </View>
            {participant.status === 'pending' && onApprove && onReject ? (
              <View style={styles.actionsRow}>
                <AppButton
                  label="Approve"
                  loading={actionLoading === participant.id}
                  onPress={() => onApprove(participant.id)}
                  variant="secondary"
                  style={styles.smallAction}
                />
                <AppButton
                  label="Reject"
                  loading={actionLoading === participant.id}
                  onPress={() => onReject(participant.id)}
                  variant="ghost"
                  style={styles.smallAction}
                />
              </View>
            ) : null}
          </Card>
        ))
      ) : (
        <EmptyState title="No attendees" message="Attendees in this status will appear here." icon="people-outline" />
      )}
    </>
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
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
    flex: 1,
  },
  infoCard: {
    gap: spacing.md,
  },
  description: {
    ...typography.body,
    color: colors.ink,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  link: {
    ...typography.body,
    color: colors.primaryDark,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  smallAction: {
    flex: 1,
  },
  participantCard: {
    gap: spacing.md,
  },
  participantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  participantCopy: {
    flex: 1,
  },
  participantName: {
    ...typography.subheading,
    color: colors.ink,
  },
  success: {
    ...typography.caption,
    color: colors.success,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
});
