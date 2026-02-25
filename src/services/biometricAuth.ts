import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const rnBiometrics = new ReactNativeBiometrics();

export class BiometricAuthService {
  /**
   * Check if biometric authentication is available on the device
   */
  static async isBiometricAvailable(): Promise<{ available: boolean; biometryType: string | null }> {
    try {
      const { available, biometryType } = await rnBiometrics.isSensorAvailable();
      
      let type = null;
      if (available) {
        if (biometryType === BiometryTypes.TouchID) {
          type = 'Touch ID';
        } else if (biometryType === BiometryTypes.FaceID) {
          type = 'Face ID';
        } else if (biometryType === BiometryTypes.Biometrics) {
          type = 'Fingerprint';
        }
      }
      
      return { available, biometryType: type };
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      return { available: false, biometryType: null };
    }
  }

  /**
   * Check if user has enabled biometric login
   */
  static async isBiometricEnabled(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem('biometric_enabled');
      return enabled === 'true';
    } catch (error) {
      console.error('Error checking biometric enabled status:', error);
      return false;
    }
  }

  /**
   * Enable biometric authentication and store user credentials
   */
  static async enableBiometric(username: string, password: string): Promise<boolean> {
    try {
      // Store credentials securely (in production, use keychain/keystore)
      await AsyncStorage.setItem('biometric_username', username);
      await AsyncStorage.setItem('biometric_password', password); // In production, encrypt this
      await AsyncStorage.setItem('biometric_enabled', 'true');
      
      return true;
    } catch (error) {
      console.error('Error enabling biometric:', error);
      return false;
    }
  }

  /**
   * Disable biometric authentication
   */
  static async disableBiometric(): Promise<void> {
    try {
      await AsyncStorage.removeItem('biometric_username');
      await AsyncStorage.removeItem('biometric_password');
      await AsyncStorage.removeItem('biometric_enabled');
    } catch (error) {
      console.error('Error disabling biometric:', error);
    }
  }

  /**
   * Authenticate using biometrics
   */
  static async authenticate(): Promise<{ success: boolean; credentials?: { username: string; password: string } }> {
    try {
      const { available } = await this.isBiometricAvailable();
      if (!available) {
        return { success: false };
      }

      const { success } = await rnBiometrics.simplePrompt({
        promptMessage: 'Authenticate to login',
        cancelButtonText: 'Cancel',
      });

      if (success) {
        // Retrieve stored credentials
        const username = await AsyncStorage.getItem('biometric_username');
        const password = await AsyncStorage.getItem('biometric_password');

        if (username && password) {
          return {
            success: true,
            credentials: { username, password },
          };
        }
      }

      return { success: false };
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return { success: false };
    }
  }

  /**
   * Get stored username for display
   */
  static async getStoredUsername(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('biometric_username');
    } catch (error) {
      console.error('Error getting stored username:', error);
      return null;
    }
  }
}
