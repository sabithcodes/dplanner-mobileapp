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
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { groupAPI } from '../services/api';
import { ProgressBar } from '../components/ProgressBar';

const GroupReportScreen = ({ route, navigation }: any) => {
  const { groupId } = route.params;
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Month and Year selection
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      const data = await groupAPI.getReport(groupId, selectedMonth, selectedYear);
      setReport(data);
    } catch (error) {
      console.error('Load report error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load report',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  }, [groupId, selectedMonth, selectedYear]);

  useEffect(() => {
    loadReport();
  }, [loadReport, selectedMonth, selectedYear]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadReport();
    setRefreshing(false);
  }, [loadReport]);

  if (loading && !report) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <LoadingOverlay visible={true} message="Generating report..." />
      </SafeAreaView>
    );
  }

  if (!report) {
    return null;
  }

  const totalSpent = parseFloat(report.summary?.total_spent || 0);
  const totalSpentAlt = parseFloat(report.summary?.total_spent_alt || 0);
  const totalExpenses = parseInt(report.summary?.total_expenses || 0);

  const reportCards = [
    {
      id: 'balances',
      title: 'Member Balances',
      description: 'View who owes and who is owed',
      icon: 'people',
      color: COLORS.primary,
      count: report.balances?.length || 0,
      route: 'MemberBalances',
    },
    {
      id: 'categories',
      title: 'Category Breakdown',
      description: 'Expenses by category',
      icon: 'pie-chart',
      color: COLORS.warning,
      count: report.categoryBreakdown?.length || 0,
      route: 'CategoryBreakdown',
    },
    {
      id: 'contributions',
      title: 'Member Contributions',
      description: 'Who paid how much',
      icon: 'wallet',
      color: COLORS.success,
      count: report.memberContributions?.length || 0,
      route: 'MemberContributions',
    },
    {
      id: 'trend',
      title: 'Monthly Trend',
      description: 'Spending over time',
      icon: 'trending-up',
      color: COLORS.info,
      count: report.monthlyTrend?.length || 0,
      route: 'MonthlyTrend',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{report.group?.name}</Text>
          </View>

          {/* Month and Year Selector */}
          <View style={styles.dateSelector}>
            <View style={styles.selectorWrapper}>
              <Text style={styles.selectorLabel}>Month</Text>
              <View style={styles.monthSelector}>
                <TouchableOpacity
                  onPress={() => {
                    if (selectedMonth === 0) {
                      setSelectedMonth(11);
                      setSelectedYear(selectedYear - 1);
                    } else {
                      setSelectedMonth(selectedMonth - 1);
                    }
                  }}
                  style={styles.arrowButton}
                >
                  <Icon name="chevron-back" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                <View style={styles.monthDisplay}>
                  <Text style={styles.monthText}>{months[selectedMonth]}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    if (selectedMonth === 11) {
                      setSelectedMonth(0);
                      setSelectedYear(selectedYear + 1);
                    } else {
                      setSelectedMonth(selectedMonth + 1);
                    }
                  }}
                  style={styles.arrowButton}
                >
                  <Icon name="chevron-forward" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.selectorWrapper}>
              <Text style={styles.selectorLabel}>Year</Text>
              <View style={styles.yearSelector}>
                <TouchableOpacity
                  onPress={() => setSelectedYear(selectedYear - 1)}
                  style={styles.arrowButton}
                >
                  <Icon name="chevron-back" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                <View style={styles.yearDisplay}>
                  <Text style={styles.yearText}>{selectedYear}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedYear(selectedYear + 1)}
                  style={styles.arrowButton}
                >
                  <Icon name="chevron-forward" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Summary Card */}
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Icon name="stats-chart" size={24} color={COLORS.primary} />
              <Text style={styles.summaryTitle}>Summary</Text>
            </View>
            <View style={styles.summaryStats}>
              <View style={styles.statItem}>
                <Icon name="receipt" size={20} color={COLORS.primary} />
                <Text style={styles.statValue}>{totalExpenses}</Text>
                <Text style={styles.statLabel}>Expenses</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Icon name="cash" size={20} color={COLORS.danger} />
                <Text style={[styles.statValue, styles.amountValue]}>
                  {totalSpent.toFixed(0)}
                </Text>
                <Text style={styles.statLabel}>Total Spent</Text>
                <Text style={styles.statCurrency}>{report.group?.currency}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Icon name="people" size={20} color={COLORS.success} />
                <Text style={styles.statValue}>{report.summary?.member_count || 0}</Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
            </View>
          </Card>

          {/* Report Cards */}
          <Text style={styles.reportsTitle}>Detailed Reports</Text>
          <View style={styles.reportGrid}>
            {reportCards.map((card) => (
              <TouchableOpacity
                key={card.id}
                style={styles.reportCard}
                onPress={() => {
                  navigation.navigate(card.route, {
                    groupId,
                    groupName: report.group?.name,
                    currency: report.group?.currency,
                    data: report[card.id === 'balances' ? 'balances' : 
                           card.id === 'categories' ? 'categoryBreakdown' : 
                           card.id === 'contributions' ? 'memberContributions' : 'monthlyTrend'],
                    totalSpent,
                    totalSpentAlt,
                    selectedMonth,
                    selectedYear,
                  });
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.reportIconWrapper, { backgroundColor: card.color + '15' }]}>
                  <Icon name={card.icon} size={32} color={card.color} />
                </View>
                <Text style={styles.reportCardTitle}>{card.title}</Text>
                <Text style={styles.reportCardDescription}>{card.description}</Text>
                <View style={styles.reportCardFooter}>
                  <View style={styles.reportCount}>
                    <Text style={styles.reportCountNumber}>{card.count}</Text>
                    <Text style={styles.reportCountLabel}>items</Text>
                  </View>
                  <Icon name="chevron-forward" size={20} color={COLORS.textSecondary} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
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
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dateSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  selectorWrapper: {
    flex: 1,
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  arrowButton: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthDisplay: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearDisplay: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  yearText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  summaryCard: {
    marginBottom: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  summaryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 20,
    color: COLORS.danger,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statCurrency: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: COLORS.border,
  },
  reportsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  reportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  reportCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reportIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  reportCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  reportCardDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12,
    lineHeight: 16,
  },
  reportCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  reportCount: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  reportCountNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  reportCountLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  balanceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  memberIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  balanceDetails: {
    flex: 1,
  },
  balanceName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  balanceSubtext: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  balanceAmount: {
    alignItems: 'flex-end',
  },
  balanceValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  positiveBalance: {
    color: COLORS.success,
  },
  negativeBalance: {
    color: COLORS.danger,
  },
  neutralBalance: {
    color: COLORS.textSecondary,
  },
  balanceCurrency: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  categoryItem: {
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.danger,
  },
  categoryPercentage: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'right',
  },
  contributionItem: {
    marginBottom: 12,
  },
  contributionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  contributionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contributionName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  contributionAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.danger,
  },
  contributionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contributionMetaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  contributionPercentage: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 12,
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  trendInfo: {
    flex: 1,
  },
  trendMonth: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  trendCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  trendAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.danger,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
});

export default GroupReportScreen;
