import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { bankAccountAPI } from '../services/api';
import { CurrencyAmountInput } from '../components/CurrencyAmountInput';
import { useCurrency, Currency } from '../contexts/CurrencyContext';

const AddBankAccountScreen = ({ navigation }: any) => {
  const [accountName, setAccountName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountType, setAccountType] = useState<'savings' | 'current' | 'wallet' | 'cash' | 'other'>('savings');
  const [initialBalance, setInitialBalance] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('INR');
  const [isDefault, setIsDefault] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { baseCurrency, convertAmount } = useCurrency();

  const accountTypes = [
    { label: 'Savings Account', value: 'savings' },
    { label: 'Current Account', value: 'current' },
    { label: 'Digital Wallet', value: 'wallet' },
    { label: 'Cash', value: 'cash' },
    { label: 'Other', value: 'other' },
  ];

  const handleSubmit = async () => {
    if (!accountName.trim() || !bankName.trim()) {
      Alert.alert('Error', 'Please enter account name and bank name');
      return;
    }

    const balance = parseFloat(initialBalance) || 0;
    const balance_alt = selectedCurrency !== baseCurrency 
      ? convertAmount(balance, selectedCurrency, baseCurrency === 'INR' ? 'AED' : 'INR')
      : null;

    try {
      setLoading(true);
      await bankAccountAPI.create({
        accountName: accountName.trim(),
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim() || undefined,
        accountType,
        initialBalance: balance,
        initialBalance_alt: balance_alt || undefined,
        currency: selectedCurrency,
        isDefault,
        notes: notes.trim() || undefined,
      });

      Alert.alert('Success', 'Bank account created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Create account error:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Details</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Account Name *</Text>
          <TextInput
            style={styles.input}
            value={accountName}
            onChangeText={setAccountName}
            placeholder="e.g., HDFC Savings"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Bank Name *</Text>
          <TextInput
            style={styles.input}
            value={bankName}
            onChangeText={setBankName}
            placeholder="e.g., HDFC Bank"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Account Number (Optional)</Text>
          <TextInput
            style={styles.input}
            value={accountNumber}
            onChangeText={setAccountNumber}
            placeholder="1234567890"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Account Type</Text>
          <View style={styles.typeContainer}>
            {accountTypes.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.typeButton,
                  accountType === type.value && styles.typeButtonActive,
                ]}
                onPress={() => setAccountType(type.value as any)}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    accountType === type.value && styles.typeButtonTextActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputContainer}>
          <CurrencyAmountInput
            value={initialBalance}
            onChangeText={setInitialBalance}
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
            label="Initial Balance"
            placeholder="0"
          />
        </View>

        <View style={styles.switchContainer}>
          <View>
            <Text style={styles.switchLabel}>Set as Default Account</Text>
            <Text style={styles.switchSubtext}>Use this for all transactions by default</Text>
          </View>
          <Switch value={isDefault} onValueChange={setIsDefault} />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add any notes about this account"
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Icon name="checkmark-circle-outline" size={24} color="#FFFFFF" />
        <Text style={styles.submitButtonText}>
          {loading ? 'Creating...' : 'Create Account'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 16,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#212121',
    backgroundColor: '#FAFAFA',
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  picker: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
  },
  typeButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#757575',
  },
  typeButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 16,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  switchSubtext: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default AddBankAccountScreen;
