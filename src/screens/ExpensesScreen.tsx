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
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { AmountDisplay } from '../components/AmountDisplay';
import { AlertDialog } from '../components/AlertDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { expenseAPI, categoryAPI } from '../services/api';
import { formatDate } from '../utils/helpers';
import { useCurrency } from '../contexts/CurrencyContext';

const ExpensesScreen = ({ navigation }: any) => {
  const { baseCurrency, formatDualAmount } = useCurrency();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'week' | 'month'>('month');
  const [alertDialog, setAlertDialog] = useState<{ visible: boolean; title: string; message: string; type: 'error' }>({ 
    visible: false, title: '', message: '', type: 'error' 
  });
  const [deleteDialog, setDeleteDialog] = useState<{ visible: boolean; expenseId: number | null; expenseName: string }>({ 
    visible: false, expenseId: null, expenseName: '' 
  });

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      
      // Load categories first
      const categoriesData = await categoryAPI.getAll();
      setCategories(categoriesData);
      
      const data = await expenseAPI.getAll();
      
      console.log('=== EXPENSE SCREEN DEBUG ===');
      console.log('Raw expenses:', JSON.stringify(data?.slice(0, 2), null, 2));
      
      if (data && Array.isArray(data)) {
        // Parse amount fields to ensure they are numbers
        const processedExpenses = data.map((e: any) => ({
          ...e,
          amount: parseFloat(e.amount) || 0,
          amount_alt: parseFloat(e.amount_alt) || 0,
        }));
        
        processedExpenses.sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime());
        
        console.log('Processed expense total:', processedExpenses.reduce((sum: number, e: any) => sum + e.amount, 0));
        
        setExpenses(processedExpenses);
      }
    } catch (error) {
      console.error('Error loading expenses:', error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
    const unsubscribe = navigation.addListener('focus', loadExpenses);
    return unsubscribe;
  }, [navigation, loadExpenses]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadExpenses();
    setRefreshing(false);
  }, [loadExpenses]);

  const getCategoryDetails = (categoryName: string) => {
    const category = categories.find(cat => cat.name === categoryName);
    return category || { icon: 'pricetag', color: COLORS.danger };
  };

  const getFilteredExpenses = () => {
    const now = new Date();
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date || expense.createdAt);
      if (filter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return expenseDate >= weekAgo;
      } else if (filter === 'month') {
        return expenseDate.getMonth() === now.getMonth() && 
               expenseDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  };

  const filteredExpenses = getFilteredExpenses();
  const totalExpense = filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
  
  const getCurrentPeriodText = () => {
    const now = new Date();
    if (filter === 'week') {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 7);
      return `${weekStart.toLocaleDateString()} - ${now.toLocaleDateString()}`;
    } else if (filter === 'month') {
      return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    return 'All time';
  };
  
  console.log('=== EXPENSE CALCULATIONS ===');
  console.log('Filtered expenses count:', filteredExpenses.length);
  console.log('Total Expense:', totalExpense);

  const deleteExpense = async (id: number, title: string) => {
    setDeleteDialog({ visible: true, expenseId: id, expenseName: title });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.expenseId) return;
    
    try {
      await expenseAPI.delete(deleteDialog.expenseId);
      setExpenses(expenses.filter(e => e.id !== deleteDialog.expenseId));
      setDeleteDialog({ visible: false, expenseId: null, expenseName: '' });
    } catch (error) {
      console.error('Error deleting expense:', error);
      setDeleteDialog({ visible: false, expenseId: null, expenseName: '' });
      setAlertDialog({ visible: true, title: 'Error', message: 'Failed to delete expense', type: 'error' });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading expenses..." />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Expenses</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddExpense')}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'week' && styles.filterTabActive]}
          onPress={() => setFilter('week')}
        >
          <Text style={[styles.filterText, filter === 'week' && styles.filterTextActive]}>
            This Week
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'month' && styles.filterTabActive]}
          onPress={() => setFilter('month')}
        >
          <Text style={[styles.filterText, filter === 'month' && styles.filterTextActive]}>
            This Month
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All Time
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryLabel}>Total Expenses</Text>
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>
                {filter === 'week' ? 'This Week' : filter === 'month' ? 'This Month' : 'All Time'}
              </Text>
            </View>
          </View>
          <AmountDisplay
            amountBase={filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0)}
            amountAlt={filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount_alt) || 0), 0)}
            size="xlarge"
            color={COLORS.danger}
            align="center"
            style={{ marginTop: 8 }}
          />
          <View style={styles.summaryFooter}>
            <Text style={styles.summaryCount}>{filteredExpenses.length} transactions</Text>
          </View>
        </Card>

        {/* Expense List */}
        <View style={styles.listContainer}>
          {filteredExpenses.map((expense) => {
            const categoryDetails = getCategoryDetails(expense.category);
            return (
            <Card key={expense.id} style={styles.expenseCard}>
              <View style={styles.expenseHeader}>
                <View style={styles.expenseLeft}>
                  <View style={[styles.categoryIcon, { backgroundColor: categoryDetails.color + '20' }]}>
                    <Icon name={categoryDetails.icon} size={24} color={categoryDetails.color} />
                  </View>
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseTitle}>{expense.title}</Text>
                    <Text style={styles.expenseCategory}>{expense.category}</Text>
                    <Text style={styles.expenseDate}>{formatDate(expense.date)}</Text>
                  </View>
                </View>
                <View style={styles.expenseRight}>
                  <AmountDisplay
                    amountBase={-expense.amount}
                    amountAlt={expense.amount_alt || 0}
                    size="medium"
                    color={COLORS.danger}
                    align="right"
                    baseStyle={{ fontWeight: '700' }}
                  />
                </View>
              </View>
              {expense.description && (
                <Text style={styles.expenseDescription}>{expense.description}</Text>
              )}
              <View style={styles.expenseFooter}>
                <Text style={styles.paymentMethod}>{expense.paymentMethod}</Text>
                {expense.isRecurring && (
                  <View style={styles.recurringBadge}>
                    <Text style={styles.recurringText}>Recurring</Text>
                  </View>
                )}
                <TouchableOpacity 
                  onPress={() => deleteExpense(expense.id, expense.title)} 
                  style={styles.deleteIconButton}
                >
                  <Icon name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            </Card>
            );
          })}

          {filteredExpenses.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No expenses yet</Text>
              <Text style={styles.emptySubtext}>
                Tap "+ Add" to record your first expense
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <AlertDialog
        visible={alertDialog.visible}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
        onClose={() => setAlertDialog({ visible: false, title: '', message: '', type: 'error' })}
      />

      <ConfirmDialog
        visible={deleteDialog.visible}
        title="Delete Expense"
        message={`Are you sure you want to delete "${deleteDialog.expenseName}"? This action cannot be undone.`}
        icon="trash"
        iconColor={COLORS.danger}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor={COLORS.danger}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ visible: false, expenseId: null, expenseName: '' })}
      />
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
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 24,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  filterText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
    paddingVertical: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  filterBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  filterBadgeText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.danger,
    marginTop: 8,
  },
  summaryCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  summaryPeriod: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  expenseCard: {
    marginBottom: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expenseLeft: {
    flexDirection: 'row',
    flex: 1,
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  expenseInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  expenseTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  expenseCategory: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  expenseDate: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  expenseRight: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.danger,
  },
  expenseDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
    paddingLeft: 68,
    lineHeight: 20,
  },
  expenseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingLeft: 68,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  paymentMethod: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  recurringBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recurringText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '700',
  },
  deleteIconButton: {
    padding: 8,
    borderRadius: 16,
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

export default ExpensesScreen;
