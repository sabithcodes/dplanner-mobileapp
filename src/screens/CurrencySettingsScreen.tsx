import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { useCurrency, Currency } from '../contexts/CurrencyContext';

const CurrencySettingsScreen = ({ navigation }: any) => {
  const {
    baseCurrency,
    alternativeCurrency,
    displayCurrency,
    conversionRate,
    setBaseCurrency,
    setAlternativeCurrency,
    setDisplayCurrency,
    setConversionRate,
  } = useCurrency();

  const [customRate, setCustomRate] = useState(conversionRate.toString());

  const currencies: Currency[] = ['INR', 'AED'];

  const handleSetBaseCurrency = (currency: Currency) => {
    setBaseCurrency(currency);
    Alert.alert('Success', `Base currency set to ${currency}`);
  };

  const handleSetDisplayCurrency = (currency: Currency) => {
    setDisplayCurrency(currency);
  };

  const handleUpdateRate = () => {
    const rate = parseFloat(customRate);
    if (isNaN(rate) || rate <= 0) {
      Alert.alert('Error', 'Please enter a valid conversion rate');
      return;
    }
    setConversionRate(rate);
    Alert.alert('Success', 'Conversion rate updated successfully');
  };

  const getCurrencyInfo = (currency: Currency) => {
    return currency === 'INR' 
      ? { name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' }
      : { name: 'UAE Dirham', symbol: 'Dh', flag: '🇦🇪' };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Currency Settings</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Base Currency Selection */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="cash" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Base Currency</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Your primary currency for storing all amounts
          </Text>

          {currencies.map((currency) => {
            const info = getCurrencyInfo(currency);
            const isSelected = currency === baseCurrency;
            
            return (
              <TouchableOpacity
                key={currency}
                style={[styles.currencyOption, isSelected && styles.currencyOptionSelected]}
                onPress={() => handleSetBaseCurrency(currency)}
                activeOpacity={0.7}
              >
                <View style={styles.currencyLeft}>
                  <Text style={styles.currencyFlag}>{info.flag}</Text>
                  <View>
                    <Text style={styles.currencyCode}>{currency}</Text>
                    <Text style={styles.currencyName}>{info.name}</Text>
                  </View>
                </View>
                <View style={styles.currencyRight}>
                  <Text style={styles.currencySymbol}>{info.symbol}</Text>
                  {isSelected && (
                    <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </Card>

        {/* Alternative Currency */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="swap-horizontal" size={24} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>Alternative Currency</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Secondary currency for automatic conversion
          </Text>

          <View style={styles.infoBox}>
            <Icon name="information-circle" size={20} color={COLORS.info} />
            <Text style={styles.infoText}>
              Alternative currency is automatically set to {alternativeCurrency}
            </Text>
          </View>
        </Card>

        {/* Display Currency */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="eye" size={24} color={COLORS.success} />
            <Text style={styles.sectionTitle}>Display Currency</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Currency used for displaying amounts in the app
          </Text>

          {currencies.map((currency) => {
            const info = getCurrencyInfo(currency);
            const isSelected = currency === displayCurrency;
            
            return (
              <TouchableOpacity
                key={currency}
                style={[styles.currencyOption, isSelected && styles.currencyOptionSelected]}
                onPress={() => handleSetDisplayCurrency(currency)}
                activeOpacity={0.7}
              >
                <View style={styles.currencyLeft}>
                  <Text style={styles.currencyFlag}>{info.flag}</Text>
                  <View>
                    <Text style={styles.currencyCode}>{currency}</Text>
                    <Text style={styles.currencyName}>{info.name}</Text>
                  </View>
                </View>
                {isSelected && (
                  <Icon name="checkmark-circle" size={24} color={COLORS.success} />
                )}
              </TouchableOpacity>
            );
          })}
        </Card>

        {/* Conversion Rate */}
        <Card style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="calculator" size={24} color={COLORS.warning} />
            <Text style={styles.sectionTitle}>Conversion Rate</Text>
          </View>
          <Text style={styles.sectionDescription}>
            1 AED = ? INR
          </Text>

          <View style={styles.rateContainer}>
            <View style={styles.rateInputContainer}>
              <Text style={styles.rateLabel}>1 AED =</Text>
              <TextInput
                style={styles.rateInput}
                value={customRate}
                onChangeText={setCustomRate}
                keyboardType="decimal-pad"
                placeholder="22.50"
                placeholderTextColor={COLORS.textLight}
              />
              <Text style={styles.rateLabel}>INR</Text>
            </View>
            <TouchableOpacity style={styles.updateButton} onPress={handleUpdateRate}>
              <Text style={styles.updateButtonText}>Update</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.currentRateBox}>
            <Text style={styles.currentRateLabel}>Current Rate:</Text>
            <Text style={styles.currentRateValue}>1 AED = {conversionRate} INR</Text>
          </View>
        </Card>

        {/* Info Card */}
        <Card style={styles.infoCard}>
          <Icon name="bulb" size={32} color={COLORS.warning} />
          <Text style={styles.infoCardTitle}>How Dual Currency Works</Text>
          <Text style={styles.infoCardText}>
            • All amounts are stored in both base and alternative currencies{'\n'}
            • When you enter an amount, it's automatically converted{'\n'}
            • You can switch between currencies when entering amounts{'\n'}
            • Display currency only affects how you see the amounts
          </Text>
        </Card>

        <View style={styles.bottomPadding} />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  sectionDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  currencyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  currencyOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  currencyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currencyFlag: {
    fontSize: 32,
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  currencyName: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  currencyRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.info + '15',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.info,
  },
  rateContainer: {
    marginBottom: 16,
  },
  rateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  rateLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  rateInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginHorizontal: 12,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  currentRateBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.success + '15',
    padding: 12,
    borderRadius: 8,
  },
  currentRateLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  currentRateValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  infoCard: {
    marginHorizontal: 20,
    alignItems: 'center',
    padding: 20,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
  },
  infoCardText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    textAlign: 'left',
    width: '100%',
  },
  bottomPadding: {
    height: 24,
  },
});

export default CurrencySettingsScreen;
