import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { AmountDisplay } from '../components/AmountDisplay';

const MonthlyTrendScreen = ({ route }: any) => {
  const { groupName, currency, data } = route.params;

  // Calculate total
  const total = data?.reduce((sum: number, month: any) => sum + parseFloat(month.total_amount), 0) || 0;
  const totalAlt = data?.reduce((sum: number, month: any) => sum + parseFloat(month.total_amount_alt || 0), 0) || 0;
  const totalExpenses = data?.reduce((sum: number, month: any) => sum + parseInt(month.expense_count), 0) || 0;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Monthly Trend</Text>
            <Text style={styles.headerSubtitle}>{groupName}</Text>
          </View>

          {/* Summary Cards */}
          <View style={styles.summaryRow}>
            <Card style={styles.summaryCard}>
              <Icon name="trending-up" size={24} color={COLORS.info} />
              <Text style={styles.summaryValue}>{totalExpenses}</Text>
              <Text style={styles.summaryLabel}>Total Expenses</Text>
            </Card>
            <Card style={styles.summaryCard}>
              <Icon name="cash" size={24} color={COLORS.danger} />
              <View style={styles.summaryAmountWrapper}>
                <AmountDisplay
                  amountBase={total}
                  amountAlt={totalAlt}
                  size="medium"
                  color={COLORS.danger}
                />
              </View>
              <Text style={styles.summaryLabel}>Total Spent</Text>
            </Card>
          </View>

          {/* Trend List */}
          <Card style={styles.card}>
            {data && data.length > 0 ? (
              data.map((month: any, index: number) => {
                const percentage = total > 0 ? (parseFloat(month.total_amount) / total) * 100 : 0;
                return (
                  <View key={index} style={styles.trendItem}>
                    <View style={styles.trendHeader}>
                      <View style={styles.trendInfo}>
                        <View style={styles.monthIcon}>
                          <Icon name="calendar" size={18} color={COLORS.info} />
                        </View>
                        <View style={styles.monthInfo}>
                          <Text style={styles.trendMonth}>{month.month}</Text>
                          <Text style={styles.trendCount}>
                            {month.expense_count} expense{month.expense_count !== 1 ? 's' : ''}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.trendAmountWrapper}>
                        <AmountDisplay
                          amountBase={parseFloat(month.total_amount)}
                          amountAlt={parseFloat(month.total_amount_alt || 0)}
                          size="medium"
                          align="right"
                          color={COLORS.danger}
                        />
                        <View style={styles.percentageBar}>
                          <View style={[styles.percentageFill, { width: `${percentage}%` }]} />
                        </View>
                        <Text style={styles.trendPercentage}>{percentage.toFixed(1)}% of total</Text>
                      </View>
                    </View>
                    {index < data.length - 1 && <View style={styles.divider} />}
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyText}>No trend data available</Text>
            )}
          </Card>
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
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 4,
  },
  summaryAmountWrapper: {
    marginTop: 12,
    marginBottom: 4,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  card: {
    padding: 16,
  },
  trendItem: {
    paddingVertical: 16,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  monthIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.info + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthInfo: {
    flex: 1,
  },
  trendMonth: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  trendCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  trendAmountWrapper: {
    alignItems: 'flex-end',
    minWidth: 120,
  },
  trendAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 8,
  },
  percentageBar: {
    width: 120,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  percentageFill: {
    height: '100%',
    backgroundColor: COLORS.info,
    borderRadius: 3,
  },
  trendPercentage: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 40,
  },
});

export default MonthlyTrendScreen;
