import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { LOAN_TYPES } from '../constants/categories';
import { loanAPI } from '../services/api';
import { useCurrency } from '../contexts/CurrencyContext';
import { CurrencyAmountInput } from '../components/CurrencyAmountInput';
import { CustomLoader } from '../components/CustomLoader';

const AddBankLoanScreen = ({ navigation }: any) => {
  const { baseCurrency, convertAndStore } = useCurrency();
  const [bankName, setBankName] = useState('');
  const [loanType, setLoanType] = useState('');
  const [principalAmount, setPrincipalAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<'INR' | 'AED'>(baseCurrency);
  const [interestRate, setInterestRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!bankName || !loanType || !principalAmount || !interestRate || !tenure) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill all required fields',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    const principal = parseFloat(principalAmount);
    const rate = parseFloat(interestRate);
    const months = parseInt(tenure);
    
    // Convert and store in both currencies
    const { amountInBase, amountInAlt } = convertAndStore(principal, selectedCurrency);
    
    const startDate = new Date();

    setLoading(true);
    try {
      console.log('Creating bank loan with data:', {
        bankName,
        loanType,
        principalAmount: amountInBase,
        principalAmount_alt: amountInAlt,
        currency: baseCurrency,
        interestRate: rate,
        tenureMonths: months,
        startDate: startDate.toISOString().split('T')[0],
      });
      
      await loanAPI.createBankLoan({
        bankName,
        loanType,
        principalAmount: amountInBase,
        principalAmount_alt: amountInAlt,
        currency: baseCurrency,
        interestRate: rate,
        tenureMonths: months,
        startDate: startDate.toISOString().split('T')[0],
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Bank loan added successfully',
        position: 'top',
        visibilityTime: 2000,
      });
      
      setTimeout(() => navigation.goBack(), 500);
    } catch (error: any) {
      console.error('Error creating bank loan:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.error || 'Failed to create bank loan';
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Text style={styles.label}>Bank Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter bank name"
            value={bankName}
            onChangeText={setBankName}
          />

          <Text style={styles.label}>Loan Type *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {LOAN_TYPES.map((type, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryChip,
                  loanType === type && { backgroundColor: COLORS.primary + '20', borderColor: COLORS.primary },
                ]}
                onPress={() => setLoanType(type)}
              >
                <Text style={[styles.categoryText, loanType === type && { color: COLORS.primary }]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Principal Amount *</Text>
          <CurrencyAmountInput
            value={principalAmount}
            onChangeText={setPrincipalAmount}
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
            label=""
            placeholder="Enter loan amount"
            showConversion={true}
          />

          <Text style={styles.label}>Interest Rate (% p.a.) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter interest rate"
            keyboardType="numeric"
            value={interestRate}
            onChangeText={setInterestRate}
          />

          <Text style={styles.label}>Tenure (Months) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter tenure in months"
            keyboardType="numeric"
            value={tenure}
            onChangeText={setTenure}
          />

          <Text style={styles.label}>Account Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter account/loan number (optional)"
            value={accountNumber}
            onChangeText={setAccountNumber}
          />

          <TouchableOpacity 
            style={[styles.saveButton, loading && styles.saveButtonDisabled]} 
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <CustomLoader size={24} color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save Loan</Text>
            )}
          </TouchableOpacity>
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
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryScroll: {
    marginBottom: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddBankLoanScreen;
