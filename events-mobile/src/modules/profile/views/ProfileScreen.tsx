import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppButton } from '../../../common/components/AppButton';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { SectionHeader } from '../../../common/components/SectionHeader';
import { colors, radius, spacing, typography } from '../../../common/theme';
import { useProfileViewModel } from '../viewmodels/useProfileViewModel';

export function ProfileScreen() {
  const vm = useProfileViewModel();
  const user = vm.user;

  return (
    <Screen>
      <Text style={styles.title}>Profile</Text>
      <Card style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name.slice(0, 1)}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
      </Card>

      <Card style={styles.preferenceCard}>
        <View style={styles.row}>
          <View style={styles.iconCopy}>
            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
            <View style={styles.copyBlock}>
              <Text style={styles.rowTitle}>Event reminders</Text>
              <Text style={styles.meta}>Mock notification preference for future push setup.</Text>
            </View>
          </View>
          <Switch
            disabled={vm.loading}
            onValueChange={vm.toggleNotifications}
            trackColor={{ false: colors.border, true: colors.primarySoft }}
            thumbColor={user?.notificationsEnabled ? colors.primary : colors.inkMuted}
            value={Boolean(user?.notificationsEnabled)}
          />
        </View>
        {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
        {vm.success ? <Text style={styles.success}>{vm.success}</Text> : null}
      </Card>

      <SectionHeader title="Account settings" />
      {['Personal details', 'Security', 'Invite preferences'].map((item) => (
        <Pressable key={item} style={styles.settingsRow}>
          <Text style={styles.rowTitle}>{item}</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
        </Pressable>
      ))}

      <AppButton label="Logout" onPress={vm.logout} variant="danger" icon="log-out-outline" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.ink,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.heading,
    color: colors.surface,
  },
  userInfo: {
    flex: 1,
  },
  name: {
    ...typography.subheading,
    color: colors.ink,
  },
  email: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  preferenceCard: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  iconCopy: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
  },
  copyBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  rowTitle: {
    ...typography.subheading,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  settingsRow: {
    minHeight: 52,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
