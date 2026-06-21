import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../theme';

type BadgeTone = 'neutral' | 'pending' | 'approved' | 'rejected' | 'declined' | 'active';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.badge, toneStyles[tone]]}>
      <Text style={[styles.label, textToneStyles[tone]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  label: {
    ...typography.caption,
    textTransform: 'capitalize',
  },
});

const toneStyles = StyleSheet.create({
  neutral: { backgroundColor: colors.surfaceMuted },
  pending: { backgroundColor: colors.warningSoft },
  approved: { backgroundColor: colors.successSoft },
  rejected: { backgroundColor: colors.dangerSoft },
  declined: { backgroundColor: colors.surfaceMuted },
  active: { backgroundColor: colors.infoSoft },
});

const textToneStyles = StyleSheet.create({
  neutral: { color: colors.inkMuted },
  pending: { color: colors.warning },
  approved: { color: colors.success },
  rejected: { color: colors.danger },
  declined: { color: colors.inkMuted },
  active: { color: colors.info },
});
