import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart, PieChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import CurrencySelector from '../components/CurrencySelector';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { AmountDisplay } from '../components/AmountDisplay';
import { calculatePercentage, groupExpensesByCategory } from '../utils/helpers';
import { budgetAPI, expenseAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const { formatDualAmount, baseCurrency, alternativeCurrency, displayCurrency, convertAmount } = useCurrency();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [expensesData, budgetsData] = await Promise.all([
        expenseAPI.getAll(),
        budgetAPI.getAll(),
      ]);
      
      console.log('=== HOME SCREEN DEBUG ===');
      console.log('Raw expenses data:', JSON.stringify(expensesData?.slice(0, 2), null, 2));
      console.log('Raw budgets data:', JSON.stringify(budgetsData?.slice(0, 2), null, 2));
      
      // Ensure amount fields are numbers and track currencies
      const processedExpenses = (expensesData || []).map((e: any) => ({
        ...e,
        amount: parseFloat(e.amount) || 0,
        amount_alt: parseFloat(e.amount_alt) || 0,
        currency: e.currency || baseCurrency
      }));
      
      const processedBudgets = (budgetsData || []).map((b: any) => ({
        ...b,
        amount: parseFloat(b.amount) || 0,
        amount_alt: parseFloat(b.amount_alt) || 0,
        spent: parseFloat(b.spent) || 0,
        spent_alt: parseFloat(b.spent_alt) || 0,
        currency: b.currency || baseCurrency
      }));
      
      console.log('Sample budget:', processedBudgets[0]);
      console.log('Budget spent_alt values:', processedBudgets.map((b: any) => ({ category: b.category, spent_alt: b.spent_alt })));
      console.log('Processed expenses total:', processedExpenses.reduce((sum: number, e: any) => sum + e.amount, 0));
      console.log('Processed budgets total:', processedBudgets.reduce((sum: number, b: any) => sum + b.amount, 0));
      
      setExpenses(processedExpenses);
      setBudgets(processedBudgets);
    } catch (error) {
      console.error('Error loading data:', error);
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

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyExpenses = expenses.filter(e => {
    const date = new Date(e.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  // Calculate totals in both base and alt currencies
  // Use spent from budgets (which includes all period-aware calculations)
  const totalExpenseBase = budgets.reduce((sum, b) => sum + (parseFloat(b.spent) || 0), 0);
  const totalExpenseAlt = budgets.reduce((sum, b) => sum + (parseFloat(b.spent_alt) || 0), 0);

  const totalBudgetBase = budgets.reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);
  const totalBudgetAlt = budgets.reduce((sum, b) => sum + (parseFloat(b.amount_alt) || 0), 0);

  // Calculate remaining budget (not account balance)
  const remainingBudgetBase = totalBudgetBase - totalExpenseBase;
  const remainingBudgetAlt = totalBudgetAlt - totalExpenseAlt;
  
  const budgetProgress = totalBudgetBase > 0 ? (totalExpenseBase / totalBudgetBase) : 0;
  
  console.log('=== CALCULATIONS ===');
  console.log('Monthly expenses count:', monthlyExpenses.length);
  if (monthlyExpenses.length > 0) {
    console.log('Sample expense:', monthlyExpenses[0]);
  }
  console.log('Total Expense Base:', totalExpenseBase);
  console.log('Total Expense Alt:', totalExpenseAlt);
  console.log('Total Budget Base:', totalBudgetBase);
  console.log('Total Budget Alt:', totalBudgetAlt);
  console.log('Remaining Budget Base:', remainingBudgetBase);
  console.log('Remaining Budget Alt:', remainingBudgetAlt);

  const expensesByCategory = groupExpensesByCategory(monthlyExpenses);
  
  const pieData = Object.entries(expensesByCategory)
    .filter(([_, amount]) => !isNaN(amount as number) && (amount as number) > 0) // Filter out NaN and zero values
    .map(([category, amount], index) => ({
      name: category,
      amount: amount as number,
      color: [COLORS.chart1, COLORS.chart2, COLORS.chart3, COLORS.chart4, COLORS.chart5, COLORS.chart6][index % 6],
      legendFontColor: COLORS.textSecondary,
      legendFontSize: 12,
    }));

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const dailyExpenses = last7Days.map(date => {
    const total = expenses
      .filter(e => e.date.startsWith(date))
      .reduce((sum, e) => sum + e.amount, 0);
    // Ensure we return 0 instead of NaN
    return isNaN(total) ? 0 : total;
  });

  const lineChartData = {
    labels: last7Days.map(d => new Date(d).getDate().toString()),
    datasets: [{
      // Filter out any NaN values and ensure minimum dataset
      data: dailyExpenses.every(v => v === 0) ? [0] : dailyExpenses.map(v => isNaN(v) ? 0 : v),
      color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
      strokeWidth: 3,
    }],
  };

  const chartConfig = {
    backgroundColor: COLORS.surface,
    backgroundGradientFrom: COLORS.surface,
    backgroundGradientTo: COLORS.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: COLORS.primary,
    },
    // Disable ALL locale-based formatting
    formatYLabel: (value: any) => String(Math.round(Number(value) || 0)),
    formatXLabel: (value: any) => String(value),
    propsForBackgroundLines: {
      strokeWidth: 0, // Hide grid lines to avoid SVG issues
    },
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading dashboard..." />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image 
              source={require('../assets/images/logo.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.greeting}>DSaver</Text>
              <Text style={styles.subtitle}>Manage your finances smartly</Text>
            </View>
          </View>
          <CurrencySelector showRateEditor={true} />
        </View>

        {/* Combined Financial Overview Card */}
        <Card style={styles.balanceCard}>
          {/* Current Balance Section */}
          <Text style={styles.balanceLabel}>Remaining Budget</Text>
          <AmountDisplay
            amountBase={remainingBudgetBase}
            amountAlt={remainingBudgetAlt}
            size="xlarge"
            color="#fff"
            align="left"
            style={{ marginTop: 8, marginBottom: 16 }}
          />
          
          {/* Budget Health Indicator */}
          <View style={styles.budgetHealthSection}>
            <View style={styles.healthBadge}>
              <Icon 
                name={budgetProgress > 1 ? 'warning' : budgetProgress > 0.8 ? 'alert-circle' : 'checkmark-circle'} 
                size={18} 
                color="#fff" 
              />
              <Text style={styles.healthText}>
                {budgetProgress > 1 ? 'Over Budget' : budgetProgress > 0.8 ? 'Alert' : 'On Track'}
              </Text>
              <Text style={styles.healthPercentage}>{(budgetProgress * 100).toFixed(0)}%</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <ProgressBar 
            progress={budgetProgress * 100} 
            height={10} 
            style={styles.progressBar}
            color={budgetProgress > 1 ? COLORS.danger : budgetProgress > 0.8 ? COLORS.warning : '#fff'}
          />

          {/* Financial Stats Grid */}
          <View style={styles.balanceStatsGrid}>
            <View style={styles.balanceStatCard}>
              <View style={styles.balanceStatIcon}>
                <Icon name="wallet" size={18} color="#fff" />
              </View>
              <Text style={styles.balanceStatLabel}>Total Budget</Text>
              <AmountDisplay
                amountBase={totalBudgetBase}
                amountAlt={totalBudgetAlt}
                size="small"
                color="#fff"
                align="center"
                style={{ marginTop: 4 }}
              />
            </View>

            <View style={styles.balanceStatDivider} />

            <View style={styles.balanceStatCard}>
              <View style={styles.balanceStatIcon}>
                <Icon name="trending-down" size={18} color="#fff" />
              </View>
              <Text style={styles.balanceStatLabel}>Spent</Text>
              <AmountDisplay
                amountBase={displayCurrency === baseCurrency ? totalExpenseBase : totalExpenseAlt}
                amountAlt={displayCurrency === baseCurrency ? totalExpenseAlt : totalExpenseBase}
                size="small"
                color="#fff"
                align="center"
                style={{ marginTop: 4 }}
              />
            </View>

            <View style={styles.balanceStatDivider} />

            <View style={styles.balanceStatCard}>
              <View style={styles.balanceStatIcon}>
                <Icon name="trending-up" size={18} color="#fff" />
              </View>
              <Text style={styles.balanceStatLabel}>Remaining</Text>
              <AmountDisplay
                amountBase={remainingBudgetBase}
                amountAlt={remainingBudgetAlt}
                size="small"
                color="#fff"
                align="center"
                style={{ marginTop: 4 }}
              />
            </View>
          </View>
        </Card>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddExpense')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.danger + '20' }]}>
              <Icon name="remove-circle" size={28} color={COLORS.danger} />
            </View>
            <Text style={styles.actionText}>Add Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddIncome')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.success + '20' }]}>
              <Icon name="add-circle" size={28} color={COLORS.success} />
            </View>
            <Text style={styles.actionText}>Add Income</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddBudget')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.primary + '20' }]}>
              <Icon name="wallet-outline" size={24} color={COLORS.primary} />
            </View>
            <Text style={styles.actionText}>Add Budget</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddEMI')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.warning + '20' }]}>
              <Icon name="card-outline" size={24} color={COLORS.warning} />
            </View>
            <Text style={styles.actionText}>Add EMI</Text>
          </TouchableOpacity>
        </View>

        {/* Expense Trend - Temporarily disabled to fix locale error */}
        {false && dailyExpenses.some(e => e > 0) && (
          <Card>
            <Text style={styles.cardTitle}>Expense Trend (Last 7 Days)</Text>
            <LineChart
              data={lineChartData}
              width={width - 64}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              withInnerLines={false}
              withOuterLines={false}
              withVerticalLines={false}
              withHorizontalLines={false}
            />
          </Card>
        )}

        {/* Recent Transactions */}
        <Card>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {monthlyExpenses.slice(0, 5).map((expense) => (
            <View key={expense.id} style={styles.transactionItem}>
              <View style={styles.transactionLeft}>
                <View style={[styles.transactionIcon, { backgroundColor: COLORS.danger + '20' }]}>
                  <Text style={styles.transactionIconText}>-</Text>
                </View>
                <View>
                  <Text style={styles.transactionTitle}>{expense.title}</Text>
                  <Text style={styles.transactionCategory}>{expense.category}</Text>
                </View>
              </View>
              <AmountDisplay
                amountBase={-expense.amount}
                amountAlt={expense.amount_alt || 0}
                size="small"
                color={COLORS.danger}
                align="right"
              />
            </View>
          ))}
          {monthlyExpenses.length === 0 && (
            <Text style={styles.noDataText}>No transactions yet</Text>
          )}
        </Card>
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
    paddingTop: 10,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 60,
    height: 60,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: -2,
  },
  balanceCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: COLORS.primary,
  },
  budgetHealthSection: {
    marginBottom: 12,
  },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  healthText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  healthPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 4,
  },
  balanceStatsGrid: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  balanceStatCard: {
    flex: 1,
    alignItems: 'center',
  },
  balanceStatIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  balanceStatLabel: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 4,
  },
  balanceStatDivider: {
    width: 1,
    backgroundColor: '#fff',
    opacity: 0.2,
    marginHorizontal: 8,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
    marginBottom: 16,
  },
  negativeBalance: {
    color: COLORS.danger,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  balanceItemLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  balanceItemValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  balanceDivider: {
    width: 1,
    backgroundColor: '#fff',
    opacity: 0.3,
  },
  incomeText: {
    color: COLORS.success,
  },
  expenseText: {
    color: COLORS.danger,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionIconText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  actionText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  budgetOverview: {
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  budgetTotal: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  progressBar: {
    marginVertical: 12,
  },
  budgetPercentage: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.danger,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  transactionCategory: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Financial Overview Chart Styles
  chartContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 10,
  },
  chartCenterInfo: {
    alignItems: 'center',
    marginBottom: 12,
  },
  chartCenterLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  chartCenterValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  onTrack: {
    color: COLORS.success,
  },
  overBudget: {
    color: COLORS.danger,
  },
  chartCenterPercentage: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  progressRing: {
    width: '100%',
  },
  mainProgressBar: {
    marginVertical: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textAlign: 'center',
  },
  insightsContainer: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  insightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    marginBottom: 8,
  },
  insightSuccess: {
    backgroundColor: COLORS.success,
  },
  insightWarning: {
    backgroundColor: COLORS.warning,
  },
  insightDanger: {
    backgroundColor: COLORS.danger,
  },
  insightText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  insightSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});

export default HomeScreen;
