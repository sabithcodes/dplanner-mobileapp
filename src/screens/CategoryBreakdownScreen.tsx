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
import { ProgressBar } from '../components/ProgressBar';
import { AmountDisplay } from '../components/AmountDisplay';

const CategoryBreakdownScreen = ({ route }: any) => {
  const { groupName, currency, data, totalSpent, totalSpentAlt } = route.params;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Category Breakdown</Text>
            <Text style={styles.headerSubtitle}>{groupName}</Text>
          </View>

          {/* Total Summary */}
          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Icon name="pie-chart" size={24} color={COLORS.warning} />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryLabel}>Total Spending</Text>
                <AmountDisplay
                  amountBase={parseFloat(totalSpent || 0)}
                  amountAlt={parseFloat(totalSpentAlt || 0)}
                  size="large"
                  color={COLORS.danger}
                />
              </View>
            </View>
          </Card>

          {/* Category List */}
          <Card style={styles.card}>
            {data && data.length > 0 ? (
              data.map((cat: any, index: number) => {
                const percentage = totalSpent > 0 ? (parseFloat(cat.total_amount) / totalSpent) * 100 : 0;
                return (
                  <View key={index} style={styles.categoryItem}>
                    <View style={styles.categoryHeader}>
                      <View style={styles.categoryInfo}>
                        <View style={styles.categoryIcon}>
                          <Icon name="pricetag" size={18} color={COLORS.warning} />
                        </View>
                        <Text style={styles.categoryName}>{cat.category}</Text>
                      </View>
                      <View style={styles.categoryAmountWrapper}>
                        <AmountDisplay
                          amountBase={parseFloat(cat.total_amount)}
                          amountAlt={parseFloat(cat.total_amount_alt || 0)}
                          size="medium"
                          align="right"
                          color={COLORS.danger}
                        />
                        <Text style={styles.categoryPercentage}>{percentage.toFixed(1)}%</Text>
                      </View>
                    </View>
                    <ProgressBar
                      progress={percentage / 100}
                      color={COLORS.warning}
                      height={10}
                    />
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyText}>No category data for selected period</Text>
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
  summaryCard: {
    marginBottom: 16,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.danger,
  },
  card: {
    padding: 16,
  },
  categoryItem: {
    marginBottom: 20,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.warning + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  categoryAmountWrapper: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 2,
  },
  categoryPercentage: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.warning,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 40,
  },
});

export default CategoryBreakdownScreen;
