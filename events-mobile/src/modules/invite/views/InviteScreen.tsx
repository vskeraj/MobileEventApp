import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Badge } from '../../../common/components/Badge';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { ErrorState, LoadingState } from '../../../common/components/StateViews';
import { colors, spacing, typography } from '../../../common/theme';
import { formatEventDate, formatEventTime } from '../../../common/utils/date';
import { useInviteViewModel } from '../viewmodels/useInviteViewModel';

export function InviteScreen({ navigation, route }: { navigation: any; route: any }) {
  const code = route.params?.code ?? 'FOUNDER-JUNE';
  const vm = useInviteViewModel(code);

  if (vm.loading) {
    return (
      <Screen>
        <LoadingState label="Opening invite..." />
      </Screen>
    );
  }

  if (!vm.invite) {
    return (
      <Screen>
        <ErrorState message={vm.error || 'Invite not found.'} onRetry={vm.refresh} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Badge label={vm.invite.status} tone="active" />
        <Text style={styles.title}>{vm.invite.eventTitle}</Text>
        <Text style={styles.copy}>Hosted by {vm.invite.hostName}</Text>
      </View>
      <Card style={styles.card}>
        <Text style={styles.description}>{vm.invite.description}</Text>
        <Text style={styles.meta}>
          {formatEventDate(vm.invite.startsAt)} at {formatEventTime(vm.invite.startsAt)}
        </Text>
        <Text style={styles.meta}>{vm.invite.location}</Text>
      </Card>

      {!vm.isAuthenticated ? (
        <Card style={styles.card}>
          <Text style={styles.description}>Login or register before accepting this invite.</Text>
          <View style={styles.actionsRow}>
            <AppButton label="Login" onPress={() => navigation.navigate('Auth', { screen: 'Login' })} style={styles.action} />
            <AppButton label="Register" onPress={() => navigation.navigate('Auth', { screen: 'Register' })} variant="secondary" style={styles.action} />
          </View>
        </Card>
      ) : (
        <View style={styles.actionsRow}>
          <AppButton
            label="Accept"
            loading={vm.actionLoading === 'accept'}
            onPress={() => void vm.accept()}
            icon="checkmark-outline"
            style={styles.action}
          />
          <AppButton
            label="Decline"
            loading={vm.actionLoading === 'decline'}
            onPress={() => void vm.decline()}
            variant="ghost"
            icon="close-outline"
            style={styles.action}
          />
        </View>
      )}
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
  description: {
    ...typography.body,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  action: {
    flex: 1,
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
