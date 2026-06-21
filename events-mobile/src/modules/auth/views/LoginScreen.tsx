import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { TextInputField } from '../../../common/components/TextInputField';
import { colors, spacing, typography } from '../../../common/theme';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';

export function LoginScreen({ navigation }: { navigation: any }) {
  const auth = useAuthViewModel();
  const [email, setEmail] = useState('host@example.com');
  const [password, setPassword] = useState('Password123!');

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Event operations</Text>
        <Text style={styles.title}>Manage hosting and attendance in one place.</Text>
        <Text style={styles.copy}>Sign in to review approvals, invite guests, and track bookings.</Text>
      </View>
      <Card style={styles.form}>
        <TextInputField
          autoCapitalize="none"
          keyboardType="email-address"
          label="Email"
          onChangeText={setEmail}
          value={email}
        />
        <TextInputField
          label="Password"
          onChangeText={setPassword}
          secureTextEntry
          value={password}
        />
        {auth.error ? <Text style={styles.error}>{auth.error}</Text> : null}
        <AppButton
          label="Login"
          loading={auth.loading}
          onPress={() => void auth.login(email, password)}
          icon="log-in-outline"
        />
        <AppButton
          label="Forgot password"
          onPress={() => navigation.navigate('ForgotPassword')}
          variant="ghost"
        />
      </Card>
      <AppButton
        label="Create account"
        onPress={() => navigation.navigate('Register')}
        variant="secondary"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.sm,
    paddingTop: spacing.xl,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    textTransform: 'uppercase',
  },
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
  error: {
    ...typography.caption,
    color: colors.danger,
  },
});
