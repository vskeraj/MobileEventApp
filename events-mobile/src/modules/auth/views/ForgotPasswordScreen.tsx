import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { TextInputField } from '../../../common/components/TextInputField';
import { colors, spacing, typography } from '../../../common/theme';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';

export function ForgotPasswordScreen({ navigation }: { navigation: any }) {
  const auth = useAuthViewModel();
  const [email, setEmail] = useState('');

  return (
    <Screen>
      <Text style={styles.title}>Reset access</Text>
      <Text style={styles.copy}>Enter your email and use the reset code from your inbox.</Text>
      <Card style={styles.form}>
        <TextInputField
          autoCapitalize="none"
          keyboardType="email-address"
          label="Email"
          onChangeText={setEmail}
          value={email}
        />
        {auth.error ? <Text style={styles.error}>{auth.error}</Text> : null}
        {auth.success ? <Text style={styles.success}>{auth.success}</Text> : null}
        <AppButton
          label="Send reset code"
          loading={auth.loading}
          onPress={() => void auth.forgotPassword(email)}
          icon="mail-outline"
        />
        <AppButton
          label="I have a code"
          onPress={() => navigation.navigate('ResetPassword')}
          variant="secondary"
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.ink,
    paddingTop: spacing.xl,
  },
  copy: {
    ...typography.body,
    color: colors.inkMuted,
  },
  form: {
    gap: spacing.md,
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
