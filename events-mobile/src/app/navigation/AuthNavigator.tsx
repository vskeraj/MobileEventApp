import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { colors } from '../../common/theme';
import { ForgotPasswordScreen } from '../../modules/auth/views/ForgotPasswordScreen';
import { LoginScreen } from '../../modules/auth/views/LoginScreen';
import { RegisterScreen } from '../../modules/auth/views/RegisterScreen';
import { ResetPasswordScreen } from '../../modules/auth/views/ResetPasswordScreen';

const Stack = createNativeStackNavigator();

export function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}
