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
import { AmountDisplay } from '../components/AmountDisplay';
import { groupAPI } from '../services/api';
import { useCurrency } from '../contexts/CurrencyContext';

const GroupsScreen = ({ navigation }: any) => {
  const { formatAmount } = useCurrency();
  const [groups, setGroups] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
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
  
  const years = Array.from({ length: 10 }, (_, i) => currentDate.getFullYear() - 5 + i);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [groupsData, invitationsData] = await Promise.all([
        groupAPI.getAll(selectedMonth, selectedYear),
        groupAPI.getPendingInvitations(),
      ]);
      setGroups(groupsData);
      setInvitations(invitationsData);
    } catch (error) {
      console.error('Load groups error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load groups',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading groups..." />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Groups</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('CreateGroup')}
        >
          <Icon name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Create</Text>
        </TouchableOpacity>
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* Pending Invitations */}
        {invitations.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="mail" size={20} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Pending Invitations ({invitations.length})</Text>
            </View>
            <TouchableOpacity
              style={styles.invitationBanner}
              onPress={() => navigation.navigate('GroupInvitations')}
            >
              <View style={styles.invitationContent}>
                <Icon name="people" size={24} color={COLORS.primary} />
                <View style={styles.invitationText}>
                  <Text style={styles.invitationTitle}>
                    You have {invitations.length} pending invitation{invitations.length > 1 ? 's' : ''}
                  </Text>
                  <Text style={styles.invitationSubtext}>Tap to view and respond</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Groups List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Groups ({groups.length})</Text>
          
          {groups.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Icon name="people-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No groups yet</Text>
              <Text style={styles.emptySubtext}>
                Create a group to split expenses with friends and family
              </Text>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => navigation.navigate('CreateGroup')}
              >
                <Icon name="add-circle" size={20} color="#fff" />
                <Text style={styles.createButtonText}>Create Your First Group</Text>
              </TouchableOpacity>
            </Card>
          ) : (
            groups.map((group) => (
              <TouchableOpacity
                key={group.id}
                onPress={() => navigation.navigate('GroupDetail', { 
                  groupId: group.id,
                  selectedMonth,
                  selectedYear
                })}
              >
                <Card style={styles.groupCard}>
                  <View style={styles.groupHeader}>
                    <View style={styles.groupIcon}>
                      <Icon name="people" size={24} color={COLORS.primary} />
                    </View>
                    <View style={styles.groupInfo}>
                      <Text style={styles.groupName}>{group.name}</Text>
                      {group.description && (
                        <Text style={styles.groupDescription} numberOfLines={1}>
                          {group.description}
                        </Text>
                      )}
                      <View style={styles.groupMeta}>
                        <View style={styles.metaItem}>
                          <Icon name="person" size={14} color={COLORS.textSecondary} />
                          <Text style={styles.metaText}>{group.member_count} members</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Icon name="receipt" size={14} color={COLORS.textSecondary} />
                          <Text style={styles.metaText}>{group.expense_count} expenses</Text>
                        </View>
                      </View>
                    </View>
                    {group.role === 'admin' && (
                      <View style={styles.adminBadge}>
                        <Text style={styles.adminText}>Admin</Text>
                      </View>
                    )}
                  </View>
                  
                  {parseFloat(group.total_spent) > 0 && (
                    <View style={styles.groupFooter}>
                      <Text style={styles.totalLabel}>Total Spent</Text>
                      <View style={styles.totalAmountWrapper}>
                        <AmountDisplay
                          amountBase={parseFloat(group.total_spent)}
                          amountAlt={parseFloat(group.total_spent_alt || 0)}
                          size="medium"
                          align="right"
                        />
                      </View>
                    </View>
                  )}
                </Card>
              </TouchableOpacity>
            ))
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  dateSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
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
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  invitationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  invitationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  invitationText: {
    flex: 1,
  },
  invitationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  invitationSubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  groupCard: {
    marginBottom: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  groupIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  groupDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  groupMeta: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  adminBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  adminText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  groupFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.danger,
  },
  totalAmountWrapper: {
    alignItems: 'flex-end',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 20,
    gap: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default GroupsScreen;
