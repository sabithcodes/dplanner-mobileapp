import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { AuthProvider } from './src/contexts/AuthContext';
import { CurrencyProvider } from './src/contexts/CurrencyContext';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/constants/colors';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <CurrencyProvider>
        <AuthProvider>
          <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
          <AppNavigator />
          <Toast />
        </AuthProvider>
      </CurrencyProvider>
    </SafeAreaProvider>
  );
}

export default App;
