import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { TextInputField } from '../../../common/components/TextInputField';
import { colors, spacing, typography } from '../../../common/theme';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';

export function ResetPasswordScreen({ navigation, route }: { navigation: any; route: any }) {
  const auth = useAuthViewModel();
  const routeCode = typeof route.params?.token === 'string' ? route.params.token : '';
  const [code, setCode] = useState(routeCode);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (routeCode) {
      setCode(routeCode);
    }
  }, [routeCode]);

  return (
    <Screen>
      <Text style={styles.title}>Reset password</Text>
      <Text style={styles.copy}>Enter the 6-digit code from your email and set a new password.</Text>
      <Card style={styles.form}>
        <TextInputField autoCapitalize="none" label="Reset code" onChangeText={setCode} value={code} />
        <TextInputField
          label="New password"
          onChangeText={setPassword}
          secureTextEntry
          value={password}
        />
        <TextInputField
          label="Confirm password"
          onChangeText={setConfirmPassword}
          secureTextEntry
          value={confirmPassword}
        />
        {auth.error ? <Text style={styles.error}>{auth.error}</Text> : null}
        {auth.success ? <Text style={styles.success}>{auth.success}</Text> : null}
        <AppButton
          label="Reset password"
          loading={auth.loading}
          onPress={() => void auth.resetPassword(code, password, confirmPassword)}
          icon="shield-checkmark-outline"
        />
      </Card>
      <AppButton label="Back to login" onPress={() => navigation.navigate('Login')} variant="ghost" />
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
