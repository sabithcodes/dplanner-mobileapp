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
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { loanAPI } from '../services/api';
import { calculateEMI, formatCurrency } from '../utils/helpers';
import { useCurrency } from '../contexts/CurrencyContext';
import { CurrencyAmountInput } from '../components/CurrencyAmountInput';
import { CustomLoader } from '../components/CustomLoader';

const AddEMIScreen = ({ navigation }: any) => {
  const { baseCurrency, convertAndStore } = useCurrency();
  const [name, setName] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<'INR' | 'AED'>(baseCurrency);
  const [interestRate, setInterestRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name || !totalAmount || !interestRate || !tenure) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill all required fields',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    const principal = parseFloat(totalAmount);
    const rate = parseFloat(interestRate);
    const months = parseInt(tenure);

    // Convert and store in both currencies
    const { amountInBase, amountInAlt } = convertAndStore(principal, selectedCurrency);

    setLoading(true);
    try {
      console.log('Creating EMI with data:', {
        name,
        totalAmount: amountInBase,
        totalAmount_alt: amountInAlt,
        currency: baseCurrency,
        interestRate: rate,
        tenureMonths: months,
        startDate: new Date().toISOString().split('T')[0],
      });
      
      await loanAPI.createEMI({
        name,
        totalAmount: amountInBase,
        totalAmount_alt: amountInAlt,
        currency: baseCurrency,
        interestRate: rate,
        tenureMonths: months,
        startDate: new Date().toISOString().split('T')[0],
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'EMI added successfully',
        position: 'top',
        visibilityTime: 2000,
      });
      
      setTimeout(() => navigation.goBack(), 500);
    } catch (error: any) {
      console.error('Error creating EMI:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.error || 'Failed to create EMI';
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

  const monthlyEMI = totalAmount && interestRate && tenure
    ? calculateEMI(parseFloat(totalAmount), parseFloat(interestRate), parseInt(tenure))
    : 0;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Text style={styles.label}>EMI Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Car Loan, Home Appliance"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Total Amount *</Text>
          <CurrencyAmountInput
            value={totalAmount}
            onChangeText={setTotalAmount}
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
            label=""
            placeholder="Enter total loan amount"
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

          <Text style={styles.label}>Category (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Vehicle, Electronics, Furniture"
            value={category}
            onChangeText={setCategory}
          />

          {monthlyEMI > 0 && (
            <View style={styles.calculatedCard}>
              <Text style={styles.calculatedLabel}>Monthly EMI</Text>
              <View style={styles.calculatedRow}>
                <Icon name="wallet-outline" size={20} color={COLORS.primary} />
                <Text style={styles.calculatedAmount}>
                  {formatCurrency(monthlyEMI)}
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity 
            style={[styles.saveButton, loading && styles.saveButtonDisabled]} 
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <CustomLoader size={24} color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save EMI</Text>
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
  calculatedCard: {
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  calculatedLabel: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  calculatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calculatedAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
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

export default AddEMIScreen;
