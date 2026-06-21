import { StyleSheet, Text } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { LoadingState } from '../../../common/components/StateViews';
import { TextInputField } from '../../../common/components/TextInputField';
import { colors, spacing, typography } from '../../../common/theme';
import { useEventFormViewModel } from '../viewmodels/useEventFormViewModel';

export function EventFormScreen({ navigation, route }: { navigation: any; route: any }) {
  const eventId = route.params?.eventId as string | undefined;
  const vm = useEventFormViewModel(eventId);

  async function save() {
    const saved = await vm.save();
    if (saved) {
      navigation.goBack();
    }
  }

  if (vm.loading) {
    return (
      <Screen>
        <LoadingState label="Preparing event form..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.title}>{eventId ? 'Edit event' : 'Create event'}</Text>
      <Text style={styles.copy}>Keep details practical so guests can quickly decide and request access.</Text>
      <Card style={styles.form}>
        <TextInputField
          label="Title"
          onChangeText={(value) => vm.updateField('title', value)}
          value={vm.values.title}
        />
        <TextInputField
          label="Description"
          multiline
          numberOfLines={4}
          onChangeText={(value) => vm.updateField('description', value)}
          style={styles.description}
          value={vm.values.description}
        />
        <TextInputField
          label="Date"
          onChangeText={(value) => vm.updateField('date', value)}
          placeholder="2026-06-30"
          value={vm.values.date}
        />
        <TextInputField
          label="Time"
          onChangeText={(value) => vm.updateField('time', value)}
          placeholder="18:00"
          value={vm.values.time}
        />
        <TextInputField
          label="Location"
          onChangeText={(value) => vm.updateField('location', value)}
          value={vm.values.location}
        />
        {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
        {vm.success ? <Text style={styles.success}>{vm.success}</Text> : null}
        <AppButton
          label={eventId ? 'Save changes' : 'Create event'}
          loading={vm.saving}
          onPress={() => void save()}
          icon="save-outline"
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.ink,
  },
  copy: {
    ...typography.body,
    color: colors.inkMuted,
  },
  form: {
    gap: spacing.md,
  },
  description: {
    minHeight: 96,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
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
