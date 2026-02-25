import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { formatCurrency, formatDate, calculatePercentage } from '../utils/helpers';
import { loanAPI } from '../services/api';
import { AmountDisplay } from '../components/AmountDisplay';
import { useCurrency } from '../contexts/CurrencyContext';

const BankLoanDetailScreen = ({ route, navigation }: any) => {
  const { loan } = route.params;
  const { convertAmount, baseCurrency, alternativeCurrency } = useCurrency();
  const [paidMonths, setPaidMonths] = useState(String(loan.paidMonths || 0));
  const [loading, setLoading] = useState(false);
  const [showPaymentSchedule, setShowPaymentSchedule] = useState(false);
  
  const currentPaidMonths = loan.paidMonths || 0;
  const progress = calculatePercentage(loan.principalAmount - loan.currentBalance, loan.principalAmount);
  const totalPaid = currentPaidMonths * loan.monthlyEMI;
  const totalPayable = loan.monthlyEMI * loan.tenure;

  const handleUpdatePayment = async () => {
    const newPaidMonths = parseInt(paidMonths);
    
    if (isNaN(newPaidMonths) || newPaidMonths < 0) {
      Alert.alert('Error', 'Please enter a valid number of paid months');
      return;
    }

    if (newPaidMonths > loan.tenure) {
      Alert.alert('Error', `Paid months cannot exceed tenure (${loan.tenure} months)`);
      return;
    }

    if (newPaidMonths === currentPaidMonths) {
      Alert.alert('Info', 'No changes to update');
      return;
    }

    try {
      setLoading(true);
      await loanAPI.updateBankLoanPayment(loan.id, newPaidMonths);
      
      Alert.alert('Success', 'Bank loan payment updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      console.error('Update bank loan payment error:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to update payment');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkMonthPaid = async () => {
    if (currentPaidMonths >= loan.tenure) {
      Alert.alert('Info', 'All months are already paid');
      return;
    }

    const newPaidMonths = currentPaidMonths + 1;
    
    Alert.alert(
      'Mark Payment',
      `Mark month ${newPaidMonths} as paid?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setLoading(true);
              await loanAPI.updateBankLoanPayment(loan.id, newPaidMonths);
              setPaidMonths(String(newPaidMonths));
              
              Alert.alert('Success', 'Payment marked successfully', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              console.error('Mark payment error:', error);
              Alert.alert('Error', error.response?.data?.error || 'Failed to mark payment');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleToggleMonthPayment = async (monthNumber: number, currentlyPaid: boolean) => {
    const action = currentlyPaid ? 'unpaid' : 'paid';
    const newPaidMonths = currentlyPaid ? monthNumber - 1 : monthNumber;
    
    Alert.alert(
      `Mark as ${action}`,
      `Mark month ${monthNumber} as ${action}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setLoading(true);
              await loanAPI.updateBankLoanPayment(loan.id, newPaidMonths);
              setPaidMonths(String(newPaidMonths));
              
              Alert.alert('Success', `Month ${monthNumber} marked as ${action}`, [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error: any) {
              console.error('Toggle month payment error:', error);
              Alert.alert('Error', error.response?.data?.error || 'Failed to update payment');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const generatePaymentSchedule = () => {
    const schedule = [];
    const startDate = new Date(loan.startDate);
    
    for (let month = 1; month <= loan.tenure; month++) {
      const paymentDate = new Date(startDate);
      paymentDate.setMonth(startDate.getMonth() + month - 1);
      
      schedule.push({
        monthNumber: month,
        date: paymentDate,
        amount: loan.monthlyEMI,
        isPaid: month <= currentPaidMonths,
        status: month <= currentPaidMonths ? 'paid' : month === currentPaidMonths + 1 ? 'upcoming' : 'pending',
      });
    }
    
    return schedule;
  };

  const paymentSchedule = generatePaymentSchedule();

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.headerCard}>
          <Text style={styles.bankName}>{loan.bankName}</Text>
          <Text style={styles.loanType}>{loan.loanType}</Text>
          <Text style={styles.balance}>{formatCurrency(loan.currentBalance)}</Text>
          <Text style={styles.balanceLabel}>Current Balance</Text>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Repayment Progress</Text>
          <ProgressBar progress={progress} height={12} style={styles.progress} />
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              {formatCurrency(loan.principalAmount - loan.currentBalance)} paid
            </Text>
            <Text style={styles.progressPercentage}>{progress.toFixed(0)}%</Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Loan Details</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Principal Amount</Text>
            <Text style={styles.value}>{formatCurrency(loan.principalAmount)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Current Balance</Text>
            <Text style={styles.value}>{formatCurrency(loan.currentBalance)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Interest Rate</Text>
            <Text style={styles.value}>{loan.interestRate}% p.a.</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Monthly EMI</Text>
            <Text style={styles.value}>{formatCurrency(loan.monthlyEMI)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Tenure</Text>
            <Text style={styles.value}>{loan.tenure} months</Text>
          </View>
          {loan.accountNumber && (
            <View style={styles.row}>
              <Text style={styles.label}>Account Number</Text>
              <Text style={styles.value}>{loan.accountNumber}</Text>
            </View>
          )}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Timeline</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Start Date</Text>
            <Text style={styles.value}>{formatDate(loan.startDate)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>End Date</Text>
            <Text style={styles.value}>{formatDate(loan.endDate)}</Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Summary</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Amount Paid</Text>
            <Text style={[styles.value, { color: COLORS.success }]}>
              {formatCurrency(loan.principalAmount - loan.currentBalance)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Amount Remaining</Text>
            <Text style={[styles.value, { color: COLORS.warning }]}>
              {formatCurrency(loan.currentBalance)}
            </Text>
          </View>
        </Card>

        {loan.status !== 'completed' && (
          <Card>
            <Text style={styles.cardTitle}>Update Payment</Text>
            
            {/* View Payment Schedule Button */}
            <TouchableOpacity 
              style={styles.scheduleButton}
              onPress={() => setShowPaymentSchedule(!showPaymentSchedule)}
            >
              <Icon 
                name={showPaymentSchedule ? 'calendar' : 'calendar-outline'} 
                size={20} 
                color={COLORS.primary} 
              />
              <Text style={styles.scheduleButtonText}>
                {showPaymentSchedule ? 'Hide' : 'View'} Payment Schedule
              </Text>
              <Icon 
                name={showPaymentSchedule ? 'chevron-up' : 'chevron-down'} 
                size={20} 
                color={COLORS.primary} 
              />
            </TouchableOpacity>

            {/* Payment Schedule List */}
            {showPaymentSchedule && (
              <View style={styles.scheduleContainer}>
                <Text style={styles.scheduleTitle}>Monthly Payment Schedule</Text>
                {paymentSchedule.map((payment) => (
                  <View 
                    key={payment.monthNumber}
                    style={[
                      styles.scheduleItem,
                      payment.isPaid && styles.scheduleItemPaid,
                      payment.status === 'upcoming' && styles.scheduleItemUpcoming,
                    ]}
                  >
                    <View style={styles.scheduleLeft}>
                      <View style={styles.monthBadge}>
                        <Text style={styles.monthNumber}>#{payment.monthNumber}</Text>
                      </View>
                      <View style={styles.scheduleInfo}>
                        <Text style={styles.scheduleMonth}>
                          {payment.date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </Text>
                        <AmountDisplay
                          amountBase={payment.amount}
                          amountAlt={convertAmount(payment.amount, baseCurrency, alternativeCurrency)}
                          size="small"
                        />
                      </View>
                    </View>
                    
                    <TouchableOpacity
                      style={[
                        styles.statusButton,
                        payment.isPaid ? styles.statusButtonPaid : styles.statusButtonPending,
                      ]}
                      onPress={() => handleToggleMonthPayment(payment.monthNumber, payment.isPaid)}
                      disabled={loading}
                    >
                      <Icon 
                        name={payment.isPaid ? 'checkmark-circle' : 'ellipse-outline'} 
                        size={20} 
                        color={payment.isPaid ? COLORS.success : COLORS.textSecondary} 
                      />
                      <Text style={[
                        styles.statusText,
                        payment.isPaid && styles.statusTextPaid,
                      ]}>
                        {payment.isPaid ? 'Paid' : 'Mark Paid'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.divider} />
            
            {/* Quick Action: Mark Next Month as Paid */}
            <View style={styles.quickActionContainer}>
              <TouchableOpacity 
                style={[styles.quickActionButton, loading && styles.quickActionButtonDisabled]} 
                onPress={handleMarkMonthPaid}
                disabled={loading || currentPaidMonths >= loan.tenure}
              >
                <Icon name="checkmark-circle" size={24} color="#fff" />
                <Text style={styles.quickActionText}>
                  Mark Month {currentPaidMonths + 1} as Paid
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />
            
            {/* Manual Entry: Enter Total Months Paid */}
            <Text style={styles.sectionLabel}>Or enter total months paid:</Text>
            <Text style={styles.label}>Number of Months Paid</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter months paid"
              keyboardType="numeric"
              value={paidMonths}
              onChangeText={setPaidMonths}
            />
            <Text style={styles.helperText}>
              Current: {currentPaidMonths} of {loan.tenure} months
            </Text>
            <TouchableOpacity 
              style={[styles.updateButton, loading && styles.updateButtonDisabled]} 
              onPress={handleUpdatePayment}
              disabled={loading}
            >
              <Text style={styles.updateButtonText}>
                {loading ? 'Updating...' : 'Update Payment'}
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
    backgroundColor: COLORS.warning,
  },
  bankName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  loanType: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  balance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  balanceLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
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
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  progressPercentage: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  updateButtonDisabled: {
    opacity: 0.6,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  quickActionContainer: {
    marginBottom: 16,
  },
  quickActionButton: {
    backgroundColor: COLORS.success,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quickActionButtonDisabled: {
    opacity: 0.5,
  },
  quickActionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    gap: 8,
  },
  scheduleButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  scheduleContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  scheduleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  scheduleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scheduleItemPaid: {
    backgroundColor: COLORS.success + '08',
    borderColor: COLORS.success + '30',
  },
  scheduleItemUpcoming: {
    backgroundColor: COLORS.warning + '08',
    borderColor: COLORS.warning + '30',
  },
  scheduleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  monthBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleMonth: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusButtonPaid: {
    backgroundColor: COLORS.success + '15',
    borderColor: COLORS.success + '30',
  },
  statusButtonPending: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statusTextPaid: {
    color: COLORS.success,
  },
});

export default BankLoanDetailScreen;
