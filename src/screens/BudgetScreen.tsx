import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { AmountDisplay } from '../components/AmountDisplay';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { budgetAPI, categoryAPI } from '../services/api';
import { formatCurrency, calculatePercentage } from '../utils/helpers';
import { useCurrency } from '../contexts/CurrencyContext';

const BudgetScreen = ({ navigation }: any) => {
  const { formatDualAmount, baseCurrency, alternativeCurrency, displayCurrency, convertAmount } = useCurrency();
  const [budgets, setBudgets] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<{ visible: boolean; budgetId: number | null; budgetName: string }>({ 
    visible: false, 
    budgetId: null, 
    budgetName: '' 
  });
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({
    manual: false,
  });

  const toggleGroup = (group: string) => {
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  // Group budgets by type
  const manualBudgets = budgets.filter(b => !b.budget_type || !b.is_auto_generated);

  const hasManualBudgets = manualBudgets.length > 0;

  const loadBudgets = useCallback(async () => {
    try {
      setLoading(true);
      
      // Load categories and budgets in parallel
      const [budgetsData, categoriesData] = await Promise.all([
        budgetAPI.getAll(),
        categoryAPI.getAll(),
      ]);
      
      console.log('=== BUDGET SCREEN DEBUG ===');
      console.log('Raw budgets:', JSON.stringify(budgetsData?.slice(0, 2), null, 2));
      
      // Parse amount fields to ensure they are numbers
      const processedBudgets = (budgetsData || []).map((b: any) => {
        const processed = {
          ...b,
          amount: parseFloat(b.amount) || 0,
          amount_alt: parseFloat(b.amount_alt) || 0,
          spent: parseFloat(b.spent) || 0,
        };
        console.log(`Budget: ${b.category}, Amount: ${processed.amount}, Spent: ${processed.spent}, Currency: ${b.currency}`);
        return processed;
      });
      
      console.log('Processed budget total:', processedBudgets.reduce((sum: number, b: any) => sum + b.amount, 0));
      
      setBudgets(processedBudgets);
      setCategories(categoriesData || []);
    } catch (error) {
      console.error('Error loading budgets:', error);
      setBudgets([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBudgets();
    const unsubscribe = navigation.addListener('focus', loadBudgets);
    return unsubscribe;
  }, [navigation, loadBudgets]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBudgets();
    setRefreshing(false);
  }, [loadBudgets]);

  const totalBudget = budgets.reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0);
  const totalBudgetAlt = budgets.reduce((sum, b) => sum + (parseFloat(b.amount_alt) || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (parseFloat(b.spent) || 0), 0);
  const totalSpentAlt = budgets.reduce((sum, b) => sum + (parseFloat(b.spent_alt) || 0), 0);
  const remaining = totalBudget - totalSpent;
  const remainingAlt = convertAmount(remaining, baseCurrency, alternativeCurrency);
  
  console.log('=== BUDGET CALCULATIONS ===');
  console.log('Total Budget:', totalBudget, 'Alt:', totalBudgetAlt);
  console.log('Total Spent:', totalSpent, 'Alt:', totalSpentAlt);
  console.log('Remaining:', remaining, 'Alt (converted):', remainingAlt);

  const deleteBudget = async (id: number, categoryName: string) => {
    setDeleteDialog({ visible: true, budgetId: id, budgetName: categoryName });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.budgetId) return;
    
    try {
      await budgetAPI.delete(deleteDialog.budgetId);
      setBudgets(budgets.filter(b => b.id !== deleteDialog.budgetId));
      setDeleteDialog({ visible: false, budgetId: null, budgetName: '' });
    } catch (error) {
      console.error('Error deleting budget:', error);
      Alert.alert('Error', 'Failed to delete budget');
      setDeleteDialog({ visible: false, budgetId: null, budgetName: '' });
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialog({ visible: false, budgetId: null, budgetName: '' });
  };

  const renderBudgetCard = (budget: any) => {
    const budgetAmount = parseFloat(budget.amount) || 0;
    const budgetAmountAlt = parseFloat(budget.amount_alt) || 0;
    const budgetSpent = parseFloat(budget.spent) || 0;
    const budgetSpentAlt = parseFloat(budget.spent_alt) || 0;
    const remainingBase = budgetAmount - budgetSpent;
    const remainingAlt = convertAmount(remainingBase, baseCurrency, alternativeCurrency);
    const overBase = budgetSpent - budgetAmount;
    const overAlt = convertAmount(overBase, baseCurrency, alternativeCurrency);
    const progressDecimal = budgetAmount > 0 ? (budgetSpent / budgetAmount) : 0;
    const progressPercentage = progressDecimal * 100; // Convert to percentage for ProgressBar
    const isOverBudget = budgetSpent > budgetAmount;
    
    // Adjust spent values based on display currency
    const displayBudgetSpent = displayCurrency === baseCurrency ? budgetSpent : budgetSpentAlt;
    const displayBudgetSpentAlt = displayCurrency === baseCurrency ? budgetSpentAlt : budgetSpent;
    
    // Find category to get icon and color
    const category = categories.find(cat => cat.name === budget.category);
    const categoryIcon = category?.icon || 'pricetag-outline';
    const categoryColor = category?.color || budget.color || COLORS.primary;
    
    return (
      <Card key={budget.id} style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <View style={styles.budgetLeft}>
            <View style={[styles.categoryIcon, { backgroundColor: categoryColor + '20' }]}>
              <Icon name={categoryIcon} size={20} color={categoryColor} />
            </View>
            <View>
              <Text style={styles.budgetCategory}>{budget.category}</Text>
              <Text style={styles.budgetPeriod}>
                {budget.period}{budget.is_auto_generated ? ' • Auto' : ''}
              </Text>
            </View>
          </View>
          {!budget.is_auto_generated && (
            <TouchableOpacity onPress={() => deleteBudget(budget.id, budget.category)}>
              <Icon name="trash-outline" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.amountRow}>
          <AmountDisplay
            amountBase={displayBudgetSpent}
            amountAlt={displayBudgetSpentAlt}
            size="medium"
            color={COLORS.text}
            align="left"
          />
          <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginHorizontal: 8 }}>of</Text>
          <AmountDisplay
            amountBase={budgetAmount}
            amountAlt={budgetAmountAlt}
            size="small"
            color={COLORS.textSecondary}
            align="left"
          />
        </View>

        <ProgressBar
          progress={progressPercentage}
          height={8}
          color={isOverBudget ? COLORS.danger : COLORS.primary}
          style={styles.budgetProgress}
        />

        <View style={styles.budgetFooter}>
          <View style={{ flex: 1 }}>
            <AmountDisplay
              amountBase={isOverBudget ? overBase : remainingBase}
              amountAlt={isOverBudget ? overAlt : remainingAlt}
              size="small"
              color={isOverBudget ? COLORS.danger : COLORS.text}
              align="left"
            />
            <Text style={[styles.remainingLabel, isOverBudget && styles.overBudgetText]}>
              {isOverBudget ? 'Over budget' : 'Remaining'}
            </Text>
          </View>
          <Text style={styles.percentageText}>{(progressDecimal * 100).toFixed(0)}%</Text>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading budgets..." />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Budgeting</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('AddIncome')}
          >
            <Icon name="wallet" size={24} color={COLORS.success} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, styles.allocateButton]}
            onPress={() => navigation.navigate('AllocateBudget')}
          >
            <Icon name="git-branch" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('AddBudget')}
          >
            <Icon name="add-circle" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Budget</Text>
          <AmountDisplay
            amountBase={budgets.reduce((sum, b) => sum + (parseFloat(b.amount) || 0), 0)}
            amountAlt={budgets.reduce((sum, b) => sum + (parseFloat(b.amount_alt) || 0), 0)}
            size="xlarge"
            color="#fff"
            align="left"
            style={{ marginTop: 8, marginBottom: 16 }}
          />
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryItemLabel}>Spent</Text>
              <AmountDisplay
                amountBase={displayCurrency === baseCurrency ? totalSpent : totalSpentAlt}
                amountAlt={displayCurrency === baseCurrency ? totalSpentAlt : totalSpent}
                size="small"
                color={COLORS.danger}
                align="center"
                style={{ marginTop: 4 }}
              />
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryItemLabel}>Remaining</Text>
              <AmountDisplay
                amountBase={remaining}
                amountAlt={remainingAlt}
                size="small"
                color={COLORS.success}
                align="center"
                style={{ marginTop: 4 }}
              />
            </View>
          </View>
          <ProgressBar 
            progress={totalBudget > 0 ? ((totalSpent / totalBudget) * 100) : 0}
            height={10} 
            style={styles.progressBar}
          />
        </Card>

        {/* Budget List */}
        <View style={styles.listContainer}>
          {!hasManualBudgets && manualBudgets.length === 0 && (
            <Card style={styles.infoCard}>
              <Icon name="information-circle" size={32} color={COLORS.primary} />
              <Text style={styles.infoTitle}>Create Your First Budget!</Text>
              <Text style={styles.infoText}>
                Add your income and then allocate funds to create budgets.
              </Text>
              <TouchableOpacity
                style={styles.ctaButton}
                onPress={() => navigation.navigate('AddIncome')}
              >
                <Icon name="cash" size={20} color="#fff" />
                <Text style={styles.ctaButtonText}>Add Income Now</Text>
              </TouchableOpacity>
            </Card>
          )}

          {/* Manual Budgets */}
          {hasManualBudgets && (
            <View style={styles.manualBudgetsSection}>
              <Text style={styles.sectionTitle}>Budgets</Text>
              {manualBudgets.map((budget) => renderBudgetCard(budget))}
            </View>
          )}

          {budgets.length === 0 && (
            <View style={styles.emptyContainer}>
              <Icon name="wallet-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No budgets yet</Text>
              <Text style={styles.emptySubtext}>Add your income for auto-budgeting or create manual budgets</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={deleteDialog.visible}
        title="Delete Budget"
        message={`Are you sure you want to delete the budget for "${deleteDialog.budgetName}"? This action cannot be undone.`}
        icon="trash"
        iconColor={COLORS.danger}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor={COLORS.danger}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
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
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  allocateButton: {
    backgroundColor: COLORS.primary,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: COLORS.primary,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryItemLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  summaryItemValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  progressBar: {
    marginTop: 8,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  infoCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  ctaButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  ctaButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  autoBudgetsSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  manualBudgetsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  budgetCard: {
    marginBottom: 12,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  budgetCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  budgetPeriod: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  spentAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalAmount: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
  budgetProgress: {
    marginVertical: 8,
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  remainingText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '500',
  },
  remainingLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  overBudgetText: {
    color: COLORS.danger,
  },
  percentageText: {
    fontSize: 12,
    color: COLORS.textSecondary,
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

export default BudgetScreen;
