import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton } from '../../../common/components/AppButton';
import { Card } from '../../../common/components/Card';
import { Screen } from '../../../common/components/Screen';
import { TextInputField } from '../../../common/components/TextInputField';
import { colors, spacing, typography } from '../../../common/theme';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';

export function RegisterScreen({ navigation }: { navigation: any }) {
  const auth = useAuthViewModel();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Screen>
      <Text style={styles.title}>Create your host account</Text>
      <Text style={styles.copy}>Create an account through the connected backend API.</Text>
      <Card style={styles.form}>
        <TextInputField label="Name" onChangeText={setName} value={name} />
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
          label="Register"
          loading={auth.loading}
          onPress={() => void auth.register(name, email, password)}
          icon="person-add-outline"
        />
      </Card>
      <AppButton label="Back to login" onPress={() => navigation.goBack()} variant="ghost" />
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
});
