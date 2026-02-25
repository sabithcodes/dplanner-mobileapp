import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { loanAPI } from '../services/api';
import { formatDate, calculatePercentage } from '../utils/helpers';
import { EMI, BankLoan, PersonalDebt } from '../types';
import { AmountDisplay } from '../components/AmountDisplay';
import { useCurrency } from '../contexts/CurrencyContext';

const LoansScreen = ({ navigation }: any) => {
  const { convertAmount, baseCurrency, alternativeCurrency } = useCurrency();
  const [emis, setEmis] = useState<EMI[]>([]);
  const [bankLoans, setBankLoans] = useState<BankLoan[]>([]);
  const [personalDebts, setPersonalDebts] = useState<PersonalDebt[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'emi' | 'loans' | 'debts'>('emi');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      console.log('=== LOANS SCREEN DEBUG ===');
      const [emisData, loansData, debtsData] = await Promise.all([
        loanAPI.getAllEMIs(),
        loanAPI.getAllBankLoans(),
        loanAPI.getAllDebts(),
      ]);
      
      console.log('EMIs:', JSON.stringify(emisData?.slice(0, 2), null, 2));
      console.log('Bank Loans:', JSON.stringify(loansData?.slice(0, 2), null, 2));
      console.log('Debts:', JSON.stringify(debtsData?.slice(0, 2), null, 2));
      
      // Parse amounts to ensure they're numbers
      const processedEMIs = (emisData || []).map((e: any) => ({...e,
        totalAmount: parseFloat(e.total_amount) || 0,
        monthlyPayment: parseFloat(e.monthly_emi) || 0,
        interestRate: parseFloat(e.interest_rate) || 0,
        tenure: parseInt(e.tenure_months) || 0,
        remainingMonths: parseInt(e.tenure_months) - parseInt(e.paid_months || 0),
        nextPaymentDate: e.next_payment_date || e.start_date,
      }));
      
      const processedLoans = (loansData || []).map((l: any) => ({
        ...l,
        principalAmount: parseFloat(l.principalAmount) || parseFloat(l.principal_amount) || 0,
        currentBalance: parseFloat(l.currentBalance) || parseFloat(l.current_balance) || parseFloat(l.principalAmount) || parseFloat(l.principal_amount) || 0,
        monthlyEMI: parseFloat(l.monthlyEMI) || parseFloat(l.monthly_emi) || 0,
        interestRate: parseFloat(l.interestRate) || parseFloat(l.interest_rate) || 0,
      }));
      
      const processedDebts = (debtsData || []).map((d: any) => ({
        ...d,
        amount: parseFloat(d.amount) || 0,
        paidAmount: parseFloat(d.paidAmount) || parseFloat(d.paid_amount) || 0,
      }));
      
      setEmis(processedEMIs);
      setBankLoans(processedLoans);
      setPersonalDebts(processedDebts);
    } catch (error) {
      console.error('Error loading loans data:', error);
      setEmis([]);
      setBankLoans([]);
      setPersonalDebts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const totalEMI = emis.reduce((sum, emi) => sum + (parseFloat(emi.monthlyPayment as any) || 0), 0);
  const totalEMI_alt = convertAmount(totalEMI, baseCurrency, alternativeCurrency);
  
  const totalLoanBalance = bankLoans.reduce((sum, loan) => sum + (parseFloat(loan.currentBalance as any) || 0), 0);
  const totalLoanBalance_alt = convertAmount(totalLoanBalance, baseCurrency, alternativeCurrency);
  
  const totalDebt = personalDebts.reduce((sum, debt) => sum + ((parseFloat(debt.amount as any) || 0) - (parseFloat(debt.paidAmount as any) || 0)), 0);
  const totalDebt_alt = convertAmount(totalDebt, baseCurrency, alternativeCurrency);
  
  console.log('=== LOANS CALCULATIONS ===');
  console.log('Total EMI:', totalEMI, 'Alt:', totalEMI_alt);
  console.log('Total Loan Balance:', totalLoanBalance, 'Alt:', totalLoanBalance_alt);
  console.log('Total Debt:', totalDebt, 'Alt:', totalDebt_alt);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading loans..." />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Loans & Debts</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'emi' && styles.tabActive]}
          onPress={() => setActiveTab('emi')}
        >
          <Text style={[styles.tabText, activeTab === 'emi' && styles.tabTextActive]}>
            EMI
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'loans' && styles.tabActive]}
          onPress={() => setActiveTab('loans')}
        >
          <Text style={[styles.tabText, activeTab === 'loans' && styles.tabTextActive]}>
            Bank Loans
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'debts' && styles.tabActive]}
          onPress={() => setActiveTab('debts')}
        >
          <Text style={[styles.tabText, activeTab === 'debts' && styles.tabTextActive]}>
            Personal Debts
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* EMI Tab */}
        {activeTab === 'emi' && (
          <>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Monthly EMI</Text>
              <AmountDisplay
                amountBase={totalEMI}
                amountAlt={totalEMI_alt}
                size="xlarge"
                color={COLORS.warning}
                align="center"
              />
              <Text style={styles.summaryCount}>{emis.length} active EMIs</Text>
            </Card>

            <View style={styles.listContainer}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Active EMIs</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => navigation.navigate('AddEMI')}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>

              {emis.map((emi) => {
                const progress = calculatePercentage(
                  emi.tenure - emi.remainingMonths,
                  emi.tenure
                );
                return (
                  <Card
                    key={emi.id}
                    onPress={() => navigation.navigate('EMIDetail', { emi })}
                  >
                    <View style={styles.itemHeader}>
                      <View style={styles.itemLeft}>
                        <Text style={styles.itemName}>{emi.name}</Text>
                        <Text style={styles.itemCategory}>{emi.category}</Text>
                      </View>
                      <View style={styles.itemRight}>
                        <AmountDisplay
                          amountBase={emi.monthlyPayment}
                          amountAlt={convertAmount(emi.monthlyPayment, baseCurrency, alternativeCurrency)}
                          size="medium"
                          align="right"
                        />
                        <Text style={styles.emiFrequency}>/mo</Text>
                      </View>
                    </View>
                    <ProgressBar progress={progress} height={6} style={styles.itemProgress} />
                    <View style={styles.itemFooter}>
                      <Text style={styles.itemInfo}>
                        {emi.remainingMonths} of {emi.tenure} months remaining
                      </Text>
                      <Text style={styles.itemDate}>
                        Next: {formatDate(emi.nextPaymentDate)}
                      </Text>
                    </View>
                  </Card>
                );
              })}

              {emis.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No EMIs yet</Text>
                  <Text style={styles.emptySubtext}>Add your EMIs to track payments</Text>
                </View>
              )}
            </View>
          </>
        )}

        {/* Bank Loans Tab */}
        {activeTab === 'loans' && (
          <>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Loan Balance</Text>
              <AmountDisplay
                amountBase={totalLoanBalance}
                amountAlt={totalLoanBalance_alt}
                size="xlarge"
                color={COLORS.warning}
                align="center"
              />
              <Text style={styles.summaryCount}>{bankLoans.length} active loans</Text>
            </Card>

            <View style={styles.listContainer}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Bank Loans</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => navigation.navigate('AddBankLoan')}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>

              {bankLoans.map((loan) => {
                const progress = calculatePercentage(
                  loan.principalAmount - loan.currentBalance,
                  loan.principalAmount
                );
                return (
                  <Card
                    key={loan.id}
                    onPress={() => navigation.navigate('BankLoanDetail', { loan })}
                  >
                    <View style={styles.itemHeader}>
                      <View>
                        <Text style={styles.itemName}>{loan.bankName}</Text>
                        <Text style={styles.itemCategory}>{loan.loanType}</Text>
                      </View>
                      <View style={styles.itemRight}>
                        <AmountDisplay
                          amountBase={loan.currentBalance}
                          amountAlt={convertAmount(loan.currentBalance, baseCurrency, alternativeCurrency)}
                          size="medium"
                          align="right"
                        />
                        <Text style={styles.itemInterest}>{loan.interestRate}% p.a.</Text>
                      </View>
                    </View>
                    <ProgressBar progress={progress} height={6} style={styles.itemProgress} />
                    <View style={styles.itemFooter}>
                      <View style={styles.emiInfo}>
                        <Text style={styles.emiLabel}>EMI: </Text>
                        <AmountDisplay
                          amountBase={loan.monthlyEMI}
                          amountAlt={convertAmount(loan.monthlyEMI, baseCurrency, alternativeCurrency)}
                          size="small"
                        />
                      </View>
                      <Text style={styles.itemInfo}>{progress.toFixed(0)}% paid</Text>
                    </View>
                  </Card>
                );
              })}

              {bankLoans.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No bank loans yet</Text>
                  <Text style={styles.emptySubtext}>Add your loans to track them</Text>
                </View>
              )}
            </View>
          </>
        )}

        {/* Personal Debts Tab */}
        {activeTab === 'debts' && (
          <>
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Outstanding Debt</Text>
              <AmountDisplay
                amountBase={totalDebt}
                amountAlt={totalDebt_alt}
                size="xlarge"
                color={COLORS.warning}
                align="center"
              />
              <Text style={styles.summaryCount}>{personalDebts.length} debts</Text>
            </Card>

            <View style={styles.listContainer}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Personal Debts</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => navigation.navigate('AddDebt')}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>

              {personalDebts.map((debt) => {
                const progress = calculatePercentage(debt.paidAmount, debt.amount);
                const remaining = debt.amount - debt.paidAmount;
                const priorityColor = 
                  debt.priority === 'high' ? COLORS.danger :
                  debt.priority === 'medium' ? COLORS.warning :
                  COLORS.success;

                return (
                  <Card
                    key={debt.id}
                    onPress={() => navigation.navigate('DebtDetail', { debt })}
                  >
                    <View style={styles.itemHeader}>
                      <View>
                        <Text style={styles.itemName}>{debt.creditorName}</Text>
                        <View style={styles.debtBadge}>
                          <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
                          <Text style={styles.itemCategory}>{debt.priority} priority</Text>
                        </View>
                      </View>
                      <AmountDisplay
                        amountBase={remaining}
                        amountAlt={convertAmount(remaining, baseCurrency, alternativeCurrency)}
                        size="medium"
                        align="right"
                      />
                    </View>
                    {debt.amount > 0 && (
                      <ProgressBar 
                        progress={progress} 
                        height={6} 
                        style={styles.itemProgress}
                        color={COLORS.success}
                      />
                    )}
                    <View style={styles.itemFooter}>
                      <View style={styles.debtPaidInfo}>
                        <Text style={styles.itemInfo}>Paid: </Text>
                        <AmountDisplay
                          amountBase={debt.paidAmount}
                          amountAlt={convertAmount(debt.paidAmount, baseCurrency, alternativeCurrency)}
                          size="small"
                        />
                        <Text style={styles.itemInfo}> of </Text>
                        <AmountDisplay
                          amountBase={debt.amount}
                          amountAlt={convertAmount(debt.amount, baseCurrency, alternativeCurrency)}
                          size="small"
                        />
                      </View>
                      <Text style={styles.itemDate}>Due: {formatDate(debt.dueDate)}</Text>
                    </View>
                  </Card>
                );
              })}

              {personalDebts.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No personal debts</Text>
                  <Text style={styles.emptySubtext}>Track your personal debts here</Text>
                </View>
              )}
            </View>
          </>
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
  header: {
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.warning,
    marginTop: 8,
  },
  itemLeft: {
    flex: 1,
  },
  emiFrequency: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  emiInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emiLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  debtPaidInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
    marginRight: 8,
  },
  summaryCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemCategory: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  itemAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  itemRight: {
    alignItems: 'flex-end',
  },
  itemInterest: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },
  itemProgress: {
    marginVertical: 8,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemInfo: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  itemDate: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  debtBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default LoansScreen;
