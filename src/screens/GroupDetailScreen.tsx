import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { AmountDisplay } from '../components/AmountDisplay';
import { groupAPI } from '../services/api';
import { formatDate } from '../utils/helpers';

const GroupDetailScreen = ({ route, navigation }: any) => {
  const { groupId, selectedMonth: routeMonth, selectedYear: routeYear } = route.params;
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'expenses' | 'members'>('expenses');
  const [selectedExpense, setSelectedExpense] = useState<any>(null);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  
  // Month/Year filter - Use route params if provided, otherwise use current date
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    routeMonth !== undefined ? routeMonth : currentDate.getMonth()
  );
  const [selectedYear, setSelectedYear] = useState(
    routeYear !== undefined ? routeYear : currentDate.getFullYear()
  );
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const loadGroupDetails = useCallback(async () => {
    try {
      setLoading(true);
      const data = await groupAPI.getById(groupId);
      setGroup(data);
    } catch (error) {
      console.error('Load group details error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load group details',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    loadGroupDetails();
    const unsubscribe = navigation.addListener('focus', loadGroupDetails);
    return unsubscribe;
  }, [navigation, loadGroupDetails]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadGroupDetails();
    setRefreshing(false);
  }, [loadGroupDetails]);

  // Filter expenses by selected month/year
  const filteredExpenses = group?.expenses?.filter((expense: any) => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === selectedMonth && expenseDate.getFullYear() === selectedYear;
  }) || [];

  const handleExpensePress = (expense: any) => {
    setSelectedExpense(expense);
    setShowExpenseModal(true);
  };

  const changeMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  if (loading && !group) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <LoadingOverlay visible={true} message="Loading group..." />
      </SafeAreaView>
    );
  }

  if (!group) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={COLORS.danger} />
          <Text style={styles.errorText}>Group not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* Group Header */}
        <Card style={styles.headerCard}>
          <View style={styles.groupHeader}>
            <View style={styles.groupIcon}>
              <Icon name="people" size={32} color={COLORS.primary} />
            </View>
            <View style={styles.groupTitleInfo}>
              <Text style={styles.groupName}>{group.name}</Text>
              {group.description && (
                <Text style={styles.groupDescription}>{group.description}</Text>
              )}
              <View style={styles.groupMetaRow}>
                <View style={styles.metaBadge}>
                  <Icon name="person" size={14} color={COLORS.primary} />
                  <Text style={styles.metaText}>{group.members?.length} members</Text>
                </View>
                <View style={styles.metaBadge}>
                  <Icon name="cash" size={14} color={COLORS.primary} />
                  <Text style={styles.metaText}>{group.currency}</Text>
                </View>
              </View>
            </View>
          </View>
        </Card>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddGroupExpense', { groupId, group })}
          >
            <Icon name="add-circle" size={20} color={COLORS.success} />
            <Text style={styles.actionButtonText}>Add Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('GroupReport', { groupId })}
          >
            <Icon name="stats-chart" size={20} color={COLORS.primary} />
            <Text style={styles.actionButtonText}>View Report</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'expenses' && styles.tabActive]}
            onPress={() => setActiveTab('expenses')}
          >
            <Text style={[styles.tabText, activeTab === 'expenses' && styles.tabTextActive]}>
              Expenses ({filteredExpenses.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'members' && styles.tabActive]}
            onPress={() => setActiveTab('members')}
          >
            <Text style={[styles.tabText, activeTab === 'members' && styles.tabTextActive]}>
              Members ({group.members?.length || 0})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Month/Year Selector - Only show in expenses tab */}
        {activeTab === 'expenses' && (
          <View style={styles.monthSelector}>
            <TouchableOpacity onPress={() => changeMonth('prev')} style={styles.monthArrow}>
              <Icon name="chevron-back" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.monthDisplay}>
              <Text style={styles.monthText}>
                {months[selectedMonth]} {selectedYear}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => changeMonth('next')} style={styles.monthArrow}>
              <Icon name="chevron-forward" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <View style={styles.tabContent}>
            {filteredExpenses.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Icon name="receipt-outline" size={48} color={COLORS.textLight} />
                <Text style={styles.emptyText}>No expenses for {months[selectedMonth]} {selectedYear}</Text>
                <Text style={styles.emptySubtext}>Add your first group expense</Text>
              </Card>
            ) : (
              filteredExpenses.map((expense: any) => (
                <TouchableOpacity key={expense.id} onPress={() => handleExpensePress(expense)}>
                  <Card style={styles.expenseCard}>
                  <View style={styles.expenseHeader}>
                    <View style={styles.expenseInfo}>
                      <Text style={styles.expenseTitle}>{expense.title}</Text>
                      <Text style={styles.expenseDetail}>
                        Paid by {expense.paid_by_name} • {formatDate(expense.date)}
                      </Text>
                      {expense.description && (
                        <Text style={styles.expenseDescription} numberOfLines={2}>
                          {expense.description}
                        </Text>
                      )}
                    </View>
                    <View style={styles.expenseAmount}>
                      <AmountDisplay
                        amountBase={parseFloat(expense.total_amount)}
                        amountAlt={parseFloat(expense.total_amount_alt || 0)}
                        size="medium"
                        color={COLORS.danger}
                        align="right"
                      />
                      <Text style={styles.splitInfo}>Split {expense.split_count} ways</Text>
                    </View>
                  </View>
                  {expense.category && (
                    <View style={styles.expenseFooter}>
                      <View style={styles.categoryBadge}>
                        <Icon name="pricetag" size={12} color={COLORS.primary} />
                        <Text style={styles.categoryText}>{expense.category}</Text>
                      </View>
                    </View>
                  )}
                  </Card>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <View style={styles.tabContent}>
            {group.members?.map((member: any) => (
              <Card key={member.id} style={styles.memberCard}>
                <View style={styles.memberInfo}>
                  <View style={styles.memberAvatar}>
                    <Icon name="person" size={24} color={COLORS.primary} />
                  </View>
                  <View style={styles.memberDetails}>
                    <Text style={styles.memberName}>{member.username}</Text>
                    <Text style={styles.memberEmail}>{member.email}</Text>
                    <Text style={styles.memberJoined}>
                      Joined {formatDate(member.joined_at)}
                    </Text>
                  </View>
                  {member.role === 'admin' && (
                    <View style={styles.adminBadge}>
                      <Text style={styles.adminText}>Admin</Text>
                    </View>
                  )}
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Expense Detail Modal */}
      <Modal
        visible={showExpenseModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowExpenseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Expense Details</Text>
              <TouchableOpacity onPress={() => setShowExpenseModal(false)} style={styles.closeButton}>
                <Icon name="close-circle" size={28} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {selectedExpense && (
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                {/* Title & Category Card */}
                <View style={styles.modalCard}>
                  <View style={styles.expenseHeaderModal}>
                    <Icon name="receipt" size={24} color={COLORS.primary} />
                    <View style={styles.expenseTitleSection}>
                      <Text style={styles.modalExpenseTitle}>{selectedExpense.title}</Text>
                      {selectedExpense.category && (
                        <View style={styles.categoryBadgeModal}>
                          <Icon name="pricetag" size={12} color={COLORS.primary} />
                          <Text style={styles.categoryTextModal}>{selectedExpense.category}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>

                {/* Amount Card */}
                <View style={styles.modalCard}>
                  <Text style={styles.cardTitle}>Total Amount</Text>
                  <View style={styles.amountContainer}>
                    <AmountDisplay
                      amountBase={parseFloat(selectedExpense.total_amount)}
                      amountAlt={parseFloat(selectedExpense.total_amount_alt || 0)}
                      size="large"
                      color={COLORS.danger}
                    />
                  </View>
                </View>

                {/* Details Card */}
                <View style={styles.modalCard}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailIconLabel}>
                      <Icon name="person" size={18} color={COLORS.primary} />
                      <Text style={styles.detailLabelText}>Paid By</Text>
                    </View>
                    <Text style={styles.detailValueText}>{selectedExpense.paid_by_name}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <View style={styles.detailIconLabel}>
                      <Icon name="calendar" size={18} color={COLORS.primary} />
                      <Text style={styles.detailLabelText}>Date</Text>
                    </View>
                    <Text style={styles.detailValueText}>{formatDate(selectedExpense.date)}</Text>
                  </View>

                  {selectedExpense.description && (
                    <View style={styles.detailRowColumn}>
                      <View style={styles.detailIconLabel}>
                        <Icon name="document-text" size={18} color={COLORS.primary} />
                        <Text style={styles.detailLabelText}>Description</Text>
                      </View>
                      <Text style={styles.descriptionText}>{selectedExpense.description}</Text>
                    </View>
                  )}
                </View>

                {/* Split Summary Card */}
                <View style={styles.modalCard}>
                  <Text style={styles.cardTitle}>Split Summary</Text>
                  <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                      <Icon name="people" size={20} color={COLORS.primary} />
                      <Text style={styles.summaryLabel}>{selectedExpense.split_count} members</Text>
                    </View>
                    <View style={styles.summaryDivider} />
                    <View style={styles.summaryItem}>
                      <Icon name="cash" size={20} color={COLORS.success} />
                      <View>
                        <AmountDisplay
                          amountBase={parseFloat(selectedExpense.total_amount) / selectedExpense.split_count}
                          amountAlt={parseFloat(selectedExpense.total_amount_alt || 0) / selectedExpense.split_count}
                          size="small"
                          color={COLORS.success}
                          align="left"
                        />
                        <Text style={styles.summarySubtext}>per person</Text>
                      </View>
                    </View>
                  </View>
                </View>
                  
                {/* Members List */}
                {selectedExpense.splits && selectedExpense.splits.length > 0 && (
                  <View style={styles.modalCard}>
                    <Text style={styles.cardTitle}>Members ({selectedExpense.splits.length})</Text>
                    {selectedExpense.splits.map((split: any, index: number) => (
                      <View key={split.id || index} style={styles.memberSplitItem}>
                        <View style={styles.memberLeftSection}>
                          <View style={styles.memberAvatarModal}>
                            <Icon name="person" size={18} color={COLORS.primary} />
                          </View>
                          <View>
                            <Text style={styles.memberNameModal}>{split.username}</Text>
                            {split.settled ? (
                              <View style={styles.settledBadgeInline}>
                                <Icon name="checkmark-circle" size={12} color={COLORS.success} />
                                <Text style={styles.settledTextInline}>Settled</Text>
                              </View>
                            ) : (
                              <Text style={styles.pendingTextInline}>Pending</Text>
                            )}
                          </View>
                        </View>
                        <View style={styles.memberRightSection}>
                          <AmountDisplay
                            amountBase={parseFloat(split.split_amount)}
                            amountAlt={parseFloat(split.split_amount_alt || 0)}
                            size="small"
                            color={COLORS.text}
                            align="right"
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerCard: {
    margin: 20,
    marginBottom: 16,
  },
  groupHeader: {
    flexDirection: 'row',
  },
  groupIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  groupTitleInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  groupDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  groupMetaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#fff',
  },
  tabContent: {
    paddingHorizontal: 20,
  },
  expenseCard: {
    marginBottom: 12,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expenseInfo: {
    flex: 1,
    marginRight: 12,
  },
  expenseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  expenseDetail: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  expenseDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  expenseAmount: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginBottom: 2,
  },
  splitInfo: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  expenseFooter: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '600',
  },
  memberCard: {
    marginBottom: 12,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  memberEmail: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  memberJoined: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  adminBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  monthArrow: {
    padding: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  monthDisplay: {
    flex: 1,
    marginHorizontal: 12,
    padding: 12,
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    alignItems: 'center',
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalScroll: {
    padding: 16,
  },
  closeButton: {
    padding: 4,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  expenseHeaderModal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  expenseTitleSection: {
    flex: 1,
  },
  modalExpenseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 6,
  },
  categoryBadgeModal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryTextModal: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  amountContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailRowColumn: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailIconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailLabelText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  detailValueText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
    marginTop: 8,
    marginLeft: 26,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  summarySubtext: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  memberSplitItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '50',
  },
  memberLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  memberAvatarModal: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberNameModal: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  memberRightSection: {
    alignItems: 'flex-end',
  },
  settledBadgeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  settledTextInline: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '600',
  },
  pendingTextInline: {
    fontSize: 11,
    color: COLORS.warning,
    fontWeight: '600',
    marginTop: 2,
  },
  detailSection: {
    marginBottom: 24,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  splitInfoContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  splitLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  splitValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  splitAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  splitAmountWrapper: {
    alignItems: 'flex-end',
  },
  memberSplitsSection: {
    marginTop: 16,
  },
  memberSplitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  memberSplitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  memberSplitInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  memberSplitName: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  memberSplitAmounts: {
    alignItems: 'flex-end',
  },
  memberSplitAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  settledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  settledText: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '600',
  },
  pendingText: {
    fontSize: 11,
    color: COLORS.warning,
    fontWeight: '600',
  },
  splitDetailText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  splitDetailAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.success,
    marginTop: 8,
  },
});

export default GroupDetailScreen;
