import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../theme';

interface FilterTabsProps<T extends string> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
}

export function FilterTabs<T extends string>({ options, value, onChange }: FilterTabsProps<T>) {
  return (
    <View style={styles.tabs}>
      {options.map((option) => {
        const active = option === value;
        return (
          <Pressable
            accessibilityRole="button"
            key={option}
            onPress={() => onChange(option)}
            style={[styles.tab, active ? styles.activeTab : undefined]}
          >
            <Text style={[styles.label, active ? styles.activeLabel : undefined]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: colors.surface,
  },
  label: {
    ...typography.caption,
    color: colors.inkMuted,
    textTransform: 'capitalize',
  },
  activeLabel: {
    color: colors.primaryDark,
  },
});
