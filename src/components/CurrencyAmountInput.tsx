import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { useCurrency, Currency } from '../contexts/CurrencyContext';

interface CurrencyAmountInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onCurrencyChange: (currency: Currency) => void;
  selectedCurrency: Currency;
  label?: string;
  placeholder?: string;
  style?: ViewStyle;
  showConversion?: boolean;
}

export const CurrencyAmountInput: React.FC<CurrencyAmountInputProps> = ({
  value,
  onChangeText,
  onCurrencyChange,
  selectedCurrency,
  label = 'Amount',
  placeholder = '0.00',
  style,
  showConversion = true,
}) => {
  const { baseCurrency, alternativeCurrency, convertAmount, getCurrencySymbol } = useCurrency();

  const toggleCurrency = () => {
    const newCurrency = selectedCurrency === baseCurrency ? alternativeCurrency : baseCurrency;
    onCurrencyChange(newCurrency);
  };

  const getConvertedAmount = (): string => {
    if (!value || parseFloat(value) === 0) return '0.00';
    const amount = parseFloat(value);
    const targetCurrency = selectedCurrency === baseCurrency ? alternativeCurrency : baseCurrency;
    const converted = convertAmount(amount, selectedCurrency, targetCurrency);
    return `${getCurrencySymbol(targetCurrency)}${converted.toFixed(2)}`;
  };

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.currencyButton}
          onPress={toggleCurrency}
          activeOpacity={0.7}
        >
          <Text style={styles.currencyText}>{selectedCurrency}</Text>
          <Icon name="swap-horizontal" size={16} color={COLORS.primary} />
        </TouchableOpacity>

        <Text style={styles.currencySymbol}>{getCurrencySymbol(selectedCurrency)}</Text>

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
        />
      </View>

      {showConversion && value && parseFloat(value) > 0 && (
        <View style={styles.conversionContainer}>
          <Icon name="swap-vertical" size={14} color={COLORS.textSecondary} />
          <Text style={styles.conversionText}>
            ≈ {getConvertedAmount()}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 56,
  },
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 12,
    gap: 6,
  },
  currencyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    padding: 0,
  },
  conversionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingLeft: 12,
    gap: 6,
  },
  conversionText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
