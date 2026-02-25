import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { useAuth } from '../contexts/AuthContext';
import { CustomLoader } from '../components/CustomLoader';
import { BiometricAuthService } from '../services/biometricAuth';

const LoginScreen = ({ navigation }: any) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [storedUsername, setStoredUsername] = useState<string | null>(null);
  const { login } = useAuth();

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    const { available, biometryType } = await BiometricAuthService.isBiometricAvailable();
    setBiometricAvailable(available);
    setBiometricType(biometryType);

    if (available) {
      const enabled = await BiometricAuthService.isBiometricEnabled();
      setBiometricEnabled(enabled);

      if (enabled) {
        const savedUsername = await BiometricAuthService.getStoredUsername();
        setStoredUsername(savedUsername);
      }
    }
  };

  const handleLogin = async (usernameParam?: string, passwordParam?: string) => {
    const loginUsername = usernameParam || username.trim();
    const loginPassword = passwordParam || password;

    if (!loginUsername || !loginPassword) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please enter username and password',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      await login(loginUsername, loginPassword);
      
      // After successful login, offer to enable biometric if available and not already enabled
      if (biometricAvailable && !biometricEnabled && !usernameParam) {
        Toast.show({
          type: 'success',
          text1: 'Enable Biometric Login?',
          text2: `Use ${biometricType} for faster login next time`,
          position: 'top',
          visibilityTime: 5000,
          onPress: () => enableBiometricAuth(loginUsername, loginPassword),
        });
      }
      
      // Navigation will be handled automatically by auth state change
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.error || 'Invalid username or password';
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: errorMessage,
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const enableBiometricAuth = async (username: string, password: string) => {
    const success = await BiometricAuthService.enableBiometric(username, password);
    if (success) {
      setBiometricEnabled(true);
      Toast.show({
        type: 'success',
        text1: 'Biometric Enabled',
        text2: `${biometricType} login is now active`,
        position: 'top',
      });
    }
  };

  const handleBiometricLogin = async () => {
    setLoading(true);
    try {
      const result = await BiometricAuthService.authenticate();
      
      if (result.success && result.credentials) {
        await handleLogin(result.credentials.username, result.credentials.password);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Authentication Failed',
          text2: 'Biometric authentication was cancelled or failed',
          position: 'top',
        });
        setLoading(false);
      }
    } catch (error) {
      console.error('Biometric login error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to authenticate with biometrics',
        position: 'top',
      });
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Image 
              source={require('../assets/images/logo.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>DSaver</Text>
            <Text style={styles.subtitle}>Personal Budget Manager</Text>
          </View>

          {/* Login Form */}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Icon name="person-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Username or Email"
                placeholderTextColor={COLORS.textLight}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Icon name="lock-closed-outline" size={20} color={COLORS.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={COLORS.textLight}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Icon
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={() => handleLogin()}
              disabled={loading}
            >
              {loading ? (
                <CustomLoader size={24} color="#fff" />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </TouchableOpacity>

            {biometricAvailable && biometricEnabled && storedUsername && (
              <TouchableOpacity
                style={styles.biometricButton}
                onPress={handleBiometricLogin}
                disabled={loading}
              >
                <Icon 
                  name={biometricType === 'Face ID' ? 'scan' : 'finger-print'} 
                  size={32} 
                  color={COLORS.primary} 
                />
                <View style={styles.biometricTextContainer}>
                  <Text style={styles.biometricButtonText}>
                    Login with {biometricType}
                  </Text>
                  <Text style={styles.biometricUsername}>{storedUsername}</Text>
                </View>
              </TouchableOpacity>
            )}

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
            >
              <Text style={styles.registerButtonText}>Create New Account</Text>
            </TouchableOpacity>
          </View>

          {/* Website Info */}
          <View style={styles.websiteBox}>
            <Icon name="globe-outline" size={16} color={COLORS.textSecondary} />
            <Text style={styles.websiteText}>dsaver.sabith.org</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  form: {
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: COLORS.text,
  },
  eyeIcon: {
    padding: 8,
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    elevation: 2,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  biometricTextContainer: {
    marginLeft: 12,
    alignItems: 'flex-start',
  },
  biometricButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  biometricUsername: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    marginHorizontal: 16,
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  registerButton: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  registerButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  websiteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 'auto',
  },
  websiteText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
});

export default LoginScreen;
