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

const MemberContributionsScreen = ({ route }: any) => {
  const { groupName, currency, data, totalSpent, totalSpentAlt } = route.params;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Member Contributions</Text>
            <Text style={styles.headerSubtitle}>{groupName}</Text>
          </View>

          {/* Total Summary */}
          <Card style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Icon name="wallet" size={24} color={COLORS.success} />
              <View style={styles.summaryInfo}>
                <Text style={styles.summaryLabel}>Total Contributions</Text>
                <AmountDisplay
                  amountBase={parseFloat(totalSpent || 0)}
                  amountAlt={parseFloat(totalSpentAlt || 0)}
                  size="large"
                  color={COLORS.danger}
                />
              </View>
            </View>
          </Card>

          {/* Contributions List */}
          <Card style={styles.card}>
            {data && data.length > 0 ? (
              data.map((member: any, index: number) => {
                const percentage = totalSpent > 0 ? (parseFloat(member.total_paid) / totalSpent) * 100 : 0;
                return (
                  <View key={index} style={styles.contributionItem}>
                    <View style={styles.contributionHeader}>
                      <View style={styles.contributionInfo}>
                        <View style={styles.memberIcon}>
                          <Icon name="person" size={20} color={COLORS.success} />
                        </View>
                        <View style={styles.memberInfo}>
                          <Text style={styles.contributionName}>{member.username}</Text>
                          <Text style={styles.contributionMeta}>
                            {member.expenses_paid} expense{member.expenses_paid !== 1 ? 's' : ''} paid
                          </Text>
                        </View>
                      </View>
                      <View style={styles.contributionAmountWrapper}>
                        <AmountDisplay
                          amountBase={parseFloat(member.total_paid)}
                          amountAlt={parseFloat(member.total_paid_alt || 0)}
                          size="medium"
                          align="right"
                          color={COLORS.danger}
                        />
                        <View style={styles.percentageBadge}>
                          <Text style={styles.contributionPercentage}>{percentage.toFixed(1)}%</Text>
                        </View>
                      </View>
                    </View>
                    {index < data.length - 1 && <View style={styles.divider} />}
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyText}>No contribution data for selected period</Text>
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
  contributionItem: {
    paddingVertical: 16,
  },
  contributionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contributionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  memberIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.success + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberInfo: {
    flex: 1,
  },
  contributionName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  contributionMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  contributionAmountWrapper: {
    alignItems: 'flex-end',
  },
  contributionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 6,
  },
  percentageBadge: {
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  contributionPercentage: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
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

export default MemberContributionsScreen;
