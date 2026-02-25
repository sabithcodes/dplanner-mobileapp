import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { AmountDisplay } from '../components/AmountDisplay';

const MemberBalancesScreen = ({ route }: any) => {
  const { groupName, currency, data } = route.params;

  // Separate members by balance status
  const owedMembers = data?.filter((m: any) => m.balance > 0) || [];
  const owingMembers = data?.filter((m: any) => m.balance < 0) || [];
  const settledMembers = data?.filter((m: any) => m.balance === 0) || [];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Member Balances</Text>
            <Text style={styles.headerSubtitle}>{groupName}</Text>
          </View>

          {/* Summary Cards */}
          <View style={styles.summaryRow}>
            <Card style={[styles.summaryCard, styles.positiveCard] as unknown as ViewStyle}>
              <View style={styles.summaryIconWrapper}>
                <Icon name="arrow-down-circle" size={28} color={COLORS.success} />
              </View>
              <Text style={styles.summaryCount}>{owedMembers.length}</Text>
              <Text style={styles.summaryLabel}>Gets Back</Text>
            </Card>
            <Card style={[styles.summaryCard, styles.negativeCard] as unknown as ViewStyle}>
              <View style={styles.summaryIconWrapper}>
                <Icon name="arrow-up-circle" size={28} color={COLORS.danger} />
              </View>
              <Text style={styles.summaryCount}>{owingMembers.length}</Text>
              <Text style={styles.summaryLabel}>Owes Money</Text>
            </Card>
            <Card style={[styles.summaryCard, styles.neutralCard] as unknown as ViewStyle}>
              <View style={styles.summaryIconWrapper}>
                <Icon name="checkmark-circle" size={28} color={COLORS.textSecondary} />
              </View>
              <Text style={styles.summaryCount}>{settledMembers.length}</Text>
              <Text style={styles.summaryLabel}>Settled</Text>
            </Card>
          </View>

          {/* Members Getting Money Back */}
          {owedMembers.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleWrapper}>
                  <Icon name="arrow-down-circle" size={20} color={COLORS.success} />
                  <Text style={styles.sectionTitle}>Gets Money Back ({owedMembers.length})</Text>
                </View>
              </View>
              {owedMembers.map((member: any, index: number) => (
                <Card key={index} style={styles.memberCard}>
                  <View style={styles.memberRow}>
                    <View style={styles.memberLeft}>
                      <View style={[styles.memberAvatar, styles.positiveAvatar]}>
                        <Icon name="person" size={24} color={COLORS.success} />
                      </View>
                      <View style={styles.memberDetails}>
                        <Text style={styles.memberName}>{member.username}</Text>
                        <View style={styles.statsRow}>
                          <View style={styles.statBadge}>
                            <Icon name="arrow-up" size={12} color={COLORS.success} />
                            <Text style={styles.statText}>Paid</Text>
                          </View>
                          <AmountDisplay
                            amountBase={parseFloat(member.total_paid || 0)}
                            amountAlt={parseFloat(member.total_paid_alt || 0)}
                            size="small"
                          />
                        </View>
                        <View style={styles.statsRow}>
                          <View style={styles.statBadge}>
                            <Icon name="arrow-down" size={12} color={COLORS.textSecondary} />
                            <Text style={styles.statText}>Owed</Text>
                          </View>
                          <AmountDisplay
                            amountBase={parseFloat(member.total_owed || 0)}
                            amountAlt={parseFloat(member.total_owed_alt || 0)}
                            size="small"
                          />
                        </View>
                      </View>
                    </View>
                    <View style={styles.memberRight}>
                      <View style={styles.balanceBadge}>
                        <Text style={styles.balanceLabel}>Gets Back</Text>
                        <AmountDisplay
                          amountBase={parseFloat(member.balance || 0)}
                          amountAlt={parseFloat(member.balance_alt || 0)}
                          size="medium"
                          align="right"
                          color={COLORS.success}
                        />
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}

          {/* Members Owing Money */}
          {owingMembers.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleWrapper}>
                  <Icon name="arrow-up-circle" size={20} color={COLORS.danger} />
                  <Text style={styles.sectionTitle}>Owes Money ({owingMembers.length})</Text>
                </View>
              </View>
              {owingMembers.map((member: any, index: number) => (
                <Card key={index} style={styles.memberCard}>
                  <View style={styles.memberRow}>
                    <View style={styles.memberLeft}>
                      <View style={[styles.memberAvatar, styles.negativeAvatar]}>
                        <Icon name="person" size={24} color={COLORS.danger} />
                      </View>
                      <View style={styles.memberDetails}>
                        <Text style={styles.memberName}>{member.username}</Text>
                        <View style={styles.statsRow}>
                          <View style={styles.statBadge}>
                            <Icon name="arrow-up" size={12} color={COLORS.success} />
                            <Text style={styles.statText}>Paid</Text>
                          </View>
                          <AmountDisplay
                            amountBase={parseFloat(member.total_paid || 0)}
                            amountAlt={parseFloat(member.total_paid_alt || 0)}
                            size="small"
                          />
                        </View>
                        <View style={styles.statsRow}>
                          <View style={styles.statBadge}>
                            <Icon name="arrow-down" size={12} color={COLORS.textSecondary} />
                            <Text style={styles.statText}>Owed</Text>
                          </View>
                          <AmountDisplay
                            amountBase={parseFloat(member.total_owed || 0)}
                            amountAlt={parseFloat(member.total_owed_alt || 0)}
                            size="small"
                          />
                        </View>
                      </View>
                    </View>
                    <View style={styles.memberRight}>
                      <View style={styles.balanceBadge}>
                        <Text style={styles.balanceLabel}>Owes</Text>
                        <AmountDisplay
                          amountBase={Math.abs(parseFloat(member.balance || 0))}
                          amountAlt={Math.abs(parseFloat(member.balance_alt || 0))}
                          size="medium"
                          align="right"
                          color={COLORS.danger}
                        />
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}

          {/* Settled Members */}
          {settledMembers.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleWrapper}>
                  <Icon name="checkmark-circle" size={20} color={COLORS.textSecondary} />
                  <Text style={styles.sectionTitle}>Settled ({settledMembers.length})</Text>
                </View>
              </View>
              {settledMembers.map((member: any, index: number) => (
                <Card key={index} style={styles.memberCard}>
                  <View style={styles.memberRow}>
                    <View style={styles.memberLeft}>
                      <View style={[styles.memberAvatar, styles.neutralAvatar]}>
                        <Icon name="person" size={24} color={COLORS.textSecondary} />
                      </View>
                      <View style={styles.memberDetails}>
                        <Text style={styles.memberName}>{member.username}</Text>
                        <View style={styles.statsRow}>
                          <View style={styles.statBadge}>
                            <Icon name="arrow-up" size={12} color={COLORS.success} />
                            <Text style={styles.statText}>Paid</Text>
                          </View>
                          <AmountDisplay
                            amountBase={parseFloat(member.total_paid || 0)}
                            amountAlt={parseFloat(member.total_paid_alt || 0)}
                            size="small"
                          />
                        </View>
                        <View style={styles.statsRow}>
                          <View style={styles.statBadge}>
                            <Icon name="arrow-down" size={12} color={COLORS.textSecondary} />
                            <Text style={styles.statText}>Owed</Text>
                          </View>
                          <AmountDisplay
                            amountBase={parseFloat(member.total_owed || 0)}
                            amountAlt={parseFloat(member.total_owed_alt || 0)}
                            size="small"
                          />
                        </View>
                      </View>
                    </View>
                    <View style={styles.memberRight}>
                      <View style={[styles.settledBadge]}>
                        <Icon name="checkmark-circle" size={16} color={COLORS.success} />
                        <Text style={styles.settledText}>Settled</Text>
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}

          {/* Empty State */}
          {data && data.length === 0 && (
            <Card style={styles.emptyCard}>
              <Icon name="people-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No balance data for selected period</Text>
            </Card>
          )}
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
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  positiveCard: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.success,
  },
  negativeCard: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.danger,
  },
  neutralCard: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.textSecondary,
  },
  summaryIconWrapper: {
    marginBottom: 8,
  },
  summaryCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  memberCard: {
    marginBottom: 12,
    padding: 16,
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  memberLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 16,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  positiveAvatar: {
    backgroundColor: COLORS.success + '15',
  },
  negativeAvatar: {
    backgroundColor: COLORS.danger + '15',
  },
  neutralAvatar: {
    backgroundColor: COLORS.textSecondary + '15',
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 60,
  },
  statText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  memberRight: {
    alignItems: 'flex-end',
  },
  balanceBadge: {
    alignItems: 'flex-end',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 12,
  },
  balanceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  settledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  settledText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.success,
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 16,
  },
});

export default MemberBalancesScreen;
