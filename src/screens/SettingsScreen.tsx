import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { BiometricAuthService } from '../services/biometricAuth';
import { useAuth } from '../contexts/AuthContext';

const SettingsScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkBiometricStatus();
  }, []);

  const checkBiometricStatus = async () => {
    const { available, biometryType } = await BiometricAuthService.isBiometricAvailable();
    setBiometricAvailable(available);
    setBiometricType(biometryType);

    if (available) {
      const enabled = await BiometricAuthService.isBiometricEnabled();
      setBiometricEnabled(enabled);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (!biometricAvailable) {
      Toast.show({
        type: 'error',
        text1: 'Not Available',
        text2: 'Biometric authentication is not available on this device',
        position: 'top',
      });
      return;
    }

    setLoading(true);
    
    if (value) {
      // Enable biometric - need to re-authenticate with password first
      Toast.show({
        type: 'info',
        text1: 'Feature Restricted',
        text2: 'Biometric can only be enabled during login. Please logout and login again to enable it.',
        position: 'top',
        visibilityTime: 5000,
      });
    } else {
      // Disable biometric - authenticate first to confirm
      try {
        const result = await BiometricAuthService.authenticate();
        
        if (result.success) {
          await BiometricAuthService.disableBiometric();
          setBiometricEnabled(false);
          Toast.show({
            type: 'success',
            text1: 'Biometric Disabled',
            text2: 'You will need to use password to login',
            position: 'top',
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Authentication Failed',
            text2: 'Could not verify your identity',
            position: 'top',
          });
        }
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to authenticate',
          position: 'top',
        });
      }
    }
    
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>

          <Card style={styles.settingCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Icon 
                    name={biometricType === 'Face ID' ? 'scan' : 'finger-print'} 
                    size={22} 
                    color={COLORS.primary} 
                  />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>
                    {biometricType || 'Biometric'} Authentication
                  </Text>
                  <Text style={styles.settingSubtitle}>
                    {biometricAvailable 
                      ? 'Login quickly and securely' 
                      : 'Not available on this device'}
                  </Text>
                </View>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                disabled={!biometricAvailable || loading}
                trackColor={{ false: COLORS.border, true: COLORS.primary + '50' }}
                thumbColor={biometricEnabled ? COLORS.primary : COLORS.textLight}
              />
            </View>
          </Card>

          <Card style={styles.settingCard}>
            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Icon name="key-outline" size={22} color={COLORS.primary} />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Change Password</Text>
                  <Text style={styles.settingSubtitle}>Update your account password</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <Card style={styles.settingCard}>
            <TouchableOpacity 
              style={styles.settingItem}
              onPress={() => navigation.navigate('CurrencySettings')}
            >
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Icon name="cash-outline" size={22} color={COLORS.primary} />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>Currency Settings</Text>
                  <Text style={styles.settingSubtitle}>
                    {user?.preferredCurrency || 'INR'}
                  </Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <Card style={styles.settingCard}>
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Icon name="information-circle-outline" size={22} color={COLORS.primary} />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>App Version</Text>
                  <Text style={styles.settingSubtitle}>1.0.0</Text>
                </View>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 10,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: 20,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingCard: {
    marginHorizontal: 20,
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});

export default SettingsScreen;
