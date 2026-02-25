import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { loanAPI } from '../services/api';
import { formatDate, calculatePercentage } from '../utils/helpers';
import { AmountDisplay } from '../components/AmountDisplay';
import { useCurrency } from '../contexts/CurrencyContext';

const DebtDetailScreen = ({ route, navigation }: any) => {
  const { debt } = route.params;
  const { convertAmount, baseCurrency, alternativeCurrency } = useCurrency();
  const [paymentAmount, setPaymentAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const progress = calculatePercentage(debt.paidAmount, debt.amount);
  const remaining = debt.amount - debt.paidAmount;

  const priorityColor = 
    debt.priority === 'high' ? COLORS.danger :
    debt.priority === 'medium' ? COLORS.warning :
    COLORS.success;

  const handlePayment = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid payment amount');
      return;
    }

    const payment = parseFloat(paymentAmount);
    if (payment > remaining) {
      Alert.alert('Error', 'Payment amount cannot exceed remaining debt');
      return;
    }

    try {
      setLoading(true);
      const newPaidAmount = debt.paidAmount + payment;
      await loanAPI.updateDebtPayment(debt.id, newPaidAmount);
      
      Alert.alert('Success', 'Payment recorded successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Record payment error:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.headerCard}>
          <Text style={styles.creditorName}>{debt.creditorName}</Text>
          <AmountDisplay
            amountBase={remaining}
            amountAlt={convertAmount(remaining, baseCurrency, alternativeCurrency)}
            size="xlarge"
            color="#fff"
            align="center"
            style={styles.remainingAmount}
          />
          <Text style={styles.remainingLabel}>Remaining</Text>
          <View style={[styles.priorityBadge, { backgroundColor: priorityColor }]}>
            <Text style={styles.priorityText}>{debt.priority.toUpperCase()} PRIORITY</Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Payment Progress</Text>
          <ProgressBar 
            progress={progress} 
            height={12} 
            style={styles.progress}
            color={COLORS.success}
          />
          <View style={styles.progressInfo}>
            <View style={styles.progressTextContainer}>
              <AmountDisplay
                amountBase={debt.paidAmount}
                amountAlt={convertAmount(debt.paidAmount, baseCurrency, alternativeCurrency)}
                size="small"
              />
              <Text style={styles.ofText}> of </Text>
              <AmountDisplay
                amountBase={debt.amount}
                amountAlt={convertAmount(debt.amount, baseCurrency, alternativeCurrency)}
                size="small"
              />
              <Text style={styles.ofText}> paid</Text>
            </View>
            <Text style={styles.progressPercentage}>{progress.toFixed(0)}%</Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Debt Details</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Total Amount</Text>
            <AmountDisplay
              amountBase={debt.amount}
              amountAlt={convertAmount(debt.amount, baseCurrency, alternativeCurrency)}
              size="small"
              align="right"
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Paid Amount</Text>
            <AmountDisplay
              amountBase={debt.paidAmount}
              amountAlt={convertAmount(debt.paidAmount, baseCurrency, alternativeCurrency)}
              size="small"
              align="right"
              color={COLORS.success}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Remaining</Text>
            <AmountDisplay
              amountBase={remaining}
              amountAlt={convertAmount(remaining, baseCurrency, alternativeCurrency)}
              size="small"
              align="right"
              color={COLORS.danger}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Due Date</Text>
            <Text style={styles.value}>{formatDate(debt.dueDate)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <Text style={[styles.value, { color: priorityColor, textTransform: 'capitalize' }]}>
              {debt.status}
            </Text>
          </View>
        </Card>

        {debt.description && (
          <Card>
            <Text style={styles.cardTitle}>Description</Text>
            <Text style={styles.description}>{debt.description}</Text>
          </Card>
        )}

        {debt.status !== 'paid' && (
          <Card>
            <Text style={styles.cardTitle}>Record Payment</Text>
            <Text style={styles.label}>Payment Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter payment amount"
              keyboardType="numeric"
              value={paymentAmount}
              onChangeText={setPaymentAmount}
            />
            <TouchableOpacity 
              style={[styles.payButton, loading && styles.payButtonDisabled]} 
              onPress={handlePayment}
              disabled={loading}
            >
              <Text style={styles.payButtonText}>
                {loading ? 'Recording...' : 'Record Payment'}
              </Text>
            </TouchableOpacity>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 12,
    alignItems: 'center',
    backgroundColor: COLORS.danger,
  },
  creditorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  remaining: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  remainingAmount: {
    marginTop: 12,
  },
  remainingLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  priorityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 12,
  },
  priorityText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  progress: {
    marginVertical: 12,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
  },
  ofText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginHorizontal: 4,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  progressPercentage: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  payButton: {
    backgroundColor: COLORS.success,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DebtDetailScreen;
