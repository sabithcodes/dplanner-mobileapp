/**
 * Environment Configuration
 * 
 * This file manages different API configurations for development and production.
 * 
 * HOW TO USE:
 * 1. For local development: Set USE_PRODUCTION = false
 * 2. For production build: Set USE_PRODUCTION = true
 * 
 * AFTER DEPLOYMENT TO CPANEL:
 * - Update PRODUCTION_API_URL with your actual domain
 * - Example: 'https://api.yourdomain.com/api'
 */

// ⚠️ TOGGLE THIS TO SWITCH BETWEEN LOCAL AND PRODUCTION
const USE_PRODUCTION = true;

// Production API URL - UPDATE THIS AFTER CPANEL DEPLOYMENT
const PRODUCTION_API_URL = 'https://api.dsaver.sabith.org/api';

// Development API URLs
const DEVELOPMENT_URLS = {
  // For Android Emulator
  androidEmulator: 'http://10.0.2.2:3000/api',
  
  // For iOS Simulator
  iosSimulator: 'http://localhost:3000/api',
  
  // For Physical Device (replace with your computer's IP)
  physicalDevice: 'http://192.168.1.100:3000/api',
};

// Auto-detect platform for development
const getDevelopmentURL = (): string => {
  const Platform = require('react-native').Platform;
  
  if (Platform.OS === 'android') {
    return DEVELOPMENT_URLS.androidEmulator;
  } else if (Platform.OS === 'ios') {
    return DEVELOPMENT_URLS.iosSimulator;
  }
  
  return DEVELOPMENT_URLS.androidEmulator;
};

// Export configuration
export const API_CONFIG = {
  BASE_URL: USE_PRODUCTION ? PRODUCTION_API_URL : getDevelopmentURL(),
  TIMEOUT: 15000,
  IS_PRODUCTION: USE_PRODUCTION,
};

// Export individual values for convenience
export const API_BASE_URL = API_CONFIG.BASE_URL;
export const API_TIMEOUT = API_CONFIG.TIMEOUT;
export const IS_PRODUCTION = API_CONFIG.IS_PRODUCTION;

// Debug info (will show in logs)
console.log('📡 API Configuration:');
console.log('  - Environment:', IS_PRODUCTION ? 'PRODUCTION' : 'DEVELOPMENT');
console.log('  - Base URL:', API_BASE_URL);
console.log('  - Timeout:', API_TIMEOUT, 'ms');
