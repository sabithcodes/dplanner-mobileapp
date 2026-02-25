import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { useCurrency } from '../contexts/CurrencyContext';
import { CurrencyAmountInput } from '../components/CurrencyAmountInput';
import api, { categoryAPI, bankAccountAPI } from '../services/api';

type AllocationMode = 'plan' | 'category';

interface AllocateBudgetScreenProps {
  navigation: any;
}

const AllocateBudgetScreen: React.FC<AllocateBudgetScreenProps> = ({ navigation }) => {
  const { baseCurrency, alternativeCurrency, conversionRate, formatAmount, formatDualAmount } = useCurrency();
  const [mode, setMode] = useState<AllocationMode>('plan');
  const [budgetPlans, setBudgetPlans] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<Set<number>>(new Set());
  const [categoryAmounts, setCategoryAmounts] = useState<{ [key: number]: string }>({});
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>('');
  const [availableAmount, setAvailableAmount] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch budget plans
      const plansResponse = await api.get('/budget-plans');
      const customPlans = plansResponse.data.plans.map((p: any) => ({
        id: p.id,
        name: p.name,
        allocations: p.allocations || [],
      }));
      setBudgetPlans(customPlans);

      // Fetch expense categories
      const categoriesData = await categoryAPI.getAll();
      const expenseCategories = categoriesData.filter((cat: any) => cat.type === 'expense');
      setCategories(expenseCategories);

      // Fetch bank accounts
      const accounts = await bankAccountAPI.getAll(true);
      setBankAccounts(accounts);
      
      // Auto-select default account
      const defaultAccount = accounts.find((acc: any) => acc.isDefault);
      if (defaultAccount) {
        setSelectedBankAccount(defaultAccount.id);
        setAvailableAmount(defaultAccount.unallocatedBalance || 0);
      } else if (accounts.length > 0) {
        setSelectedBankAccount(accounts[0].id);
        setAvailableAmount(accounts[0].unallocatedBalance || 0);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load data',
        position: 'top',
      });
    }
  };

  const handleBankAccountChange = (accountId: string) => {
    setSelectedBankAccount(accountId);
    const account = bankAccounts.find(acc => acc.id === accountId);
    if (account) {
      setAvailableAmount(account.unallocatedBalance || 0);
    }
  };

  const toggleCategory = (categoryId: number) => {
    const newSelected = new Set(selectedCategories);
    if (newSelected.has(categoryId)) {
      newSelected.delete(categoryId);
      const newAmounts = { ...categoryAmounts };
      delete newAmounts[categoryId];
      setCategoryAmounts(newAmounts);
    } else {
      newSelected.add(categoryId);
    }
    setSelectedCategories(newSelected);
  };

  const handleCategoryAmountChange = (categoryId: number, amount: string) => {
    setCategoryAmounts({
      ...categoryAmounts,
      [categoryId]: amount,
    });
  };

  const calculateTotalAllocation = () => {
    if (mode === 'plan' && selectedPlan) {
      return selectedPlan.allocations.reduce((sum: number, alloc: any) => {
        return sum + (alloc.allocation_percentage / 100) * availableAmount;
      }, 0);
    } else if (mode === 'category') {
      return Array.from(selectedCategories).reduce((sum, catId) => {
        return sum + (parseFloat(categoryAmounts[catId]) || 0);
      }, 0);
    }
    return 0;
  };

  const handleAllocate = async () => {
    if (!selectedBankAccount) {
      Alert.alert('Error', 'Please select a bank account');
      return;
    }

    if (availableAmount <= 0) {
      Alert.alert('No Funds', 'No unallocated funds available in selected account');
      return;
    }

    const totalAllocation = calculateTotalAllocation();
    
    if (totalAllocation > availableAmount) {
      Alert.alert('Error', 'Total allocation exceeds available unallocated funds');
      return;
    }

    if (totalAllocation === 0) {
      Alert.alert('Error', mode === 'plan' ? 'Please select a budget plan' : 'Please select categories and enter amounts');
      return;
    }

    setLoading(true);

    try {
      const allocationData = {
        bankAccountId: selectedBankAccount,
        mode,
        budgetPlanId: mode === 'plan' ? selectedPlan?.id : null,
        categories: mode === 'category' ? Array.from(selectedCategories).map(catId => ({
          categoryId: catId,
          amount: parseFloat(categoryAmounts[catId]) || 0,
        })) : null,
      };

      await api.post('/budgets/allocate', allocationData);

      Toast.show({
        type: 'success',
        text1: 'Budget Allocated!',
        text2: `${(() => {
          // Calculate alternate currency amount for the toast message
          const selectedAccount = bankAccounts.find(acc => acc.id === selectedBankAccount);
          const availableAmountAlt = selectedAccount?.unallocatedBalance_alt || 0;
          const ratio = availableAmount > 0 ? (availableAmountAlt / availableAmount) : 0;
          const altTotalAllocation = totalAllocation * ratio;
          return formatDualAmount(totalAllocation, altTotalAllocation, true);
        })()} allocated successfully`,
        position: 'top',
        visibilityTime: 3000,
      });

      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      console.error('Error allocating budget:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to allocate budget',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const totalAllocation = calculateTotalAllocation();
  const remaining = availableAmount - totalAllocation;

  return (
    <ScrollView style={styles.container}>
      {/* Mode Selection */}
      <View style={styles.modeSelector}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'plan' && styles.modeButtonActive]}
          onPress={() => setMode('plan')}
        >
          <Icon name="list" size={20} color={mode === 'plan' ? '#fff' : COLORS.primary} />
          <Text style={[styles.modeButtonText, mode === 'plan' && styles.modeButtonTextActive]}>
            By Plan
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'category' && styles.modeButtonActive]}
          onPress={() => setMode('category')}
        >
          <Icon name="grid" size={20} color={mode === 'category' ? '#fff' : COLORS.primary} />
          <Text style={[styles.modeButtonText, mode === 'category' && styles.modeButtonTextActive]}>
            By Category
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bank Account Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Bank Account</Text>
        {bankAccounts.map(account => (
          <TouchableOpacity
            key={account.id}
            style={[
              styles.accountCard,
              selectedBankAccount === account.id && styles.accountCardSelected,
            ]}
            onPress={() => handleBankAccountChange(account.id)}
          >
            <View style={styles.accountInfo}>
              <Icon
                name={selectedBankAccount === account.id ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={COLORS.primary}
              />
              <View style={styles.accountDetails}>
                <Text style={styles.accountName}>{account.accountName}</Text>
                <Text style={styles.bankName}>{account.bankName}</Text>
              </View>
            </View>
            <View style={styles.accountBalance}>
              <Text style={styles.balanceLabel}>Unallocated</Text>
              <Text style={styles.balanceAmount}>
                {formatDualAmount(account.unallocatedBalance || 0, account.unallocatedBalance_alt || 0, true)}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Plan-based Mode */}
      {mode === 'plan' && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Select Budget Plan</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('AddBudgetPlan')}
            >
              <Icon name="add-circle" size={18} color={COLORS.primary} />
              <Text style={styles.createButtonText}>Create</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.helpText}>
            Choose a budget plan to automatically distribute funds across categories
          </Text>
          
          {budgetPlans.map(plan => (
            <TouchableOpacity
              key={plan.id}
              style={[
                styles.planCard,
                selectedPlan?.id === plan.id && styles.planCardSelected,
              ]}
              onPress={() => setSelectedPlan(plan)}
            >
              <View style={styles.planHeader}>
                <Icon
                  name={selectedPlan?.id === plan.id ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={COLORS.primary}
                />
                <Text style={styles.planName}>{plan.name}</Text>
              </View>
              {selectedPlan?.id === plan.id && plan.allocations.length > 0 && (
                <View style={styles.allocationPreview}>
                  {plan.allocations.map((alloc: any) => {
                    const baseAmount = (alloc.allocation_percentage / 100) * availableAmount;
                    // Get the selected account to access unallocated balance in alt currency
                    const selectedAccount = bankAccounts.find(acc => acc.id === selectedBankAccount);
                    const availableAmountAlt = selectedAccount?.unallocatedBalance_alt || 0;
                    const altAmount = (alloc.allocation_percentage / 100) * availableAmountAlt;
                    return (
                      <View key={alloc.category_id} style={styles.allocationItem}>
                        <Text style={styles.allocationCategory}>
                          {alloc.category_name} ({alloc.allocation_percentage}%)
                        </Text>
                        <Text style={styles.allocationAmount}>
                          {formatDualAmount(baseAmount, altAmount, true)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Category-based Mode */}
      {mode === 'category' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Categories</Text>
          <Text style={styles.helpText}>
            Choose categories and enter amounts for each
          </Text>
          
          {categories.length === 0 ? (
            <View style={styles.emptyCategories}>
              <Icon name="folder-open" size={32} color={COLORS.textSecondary} />
              <Text style={styles.emptyCategoriesText}>No expense categories found</Text>
              <Text style={styles.emptyCategoriesSubtext}>Add categories in the Categories section</Text>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categories.map(category => (
                <View key={category.id} style={styles.categoryItem}>
                  <TouchableOpacity
                    style={[
                      styles.categoryCard,
                      selectedCategories.has(category.id) && styles.categoryCardSelected,
                    ]}
                    onPress={() => toggleCategory(category.id)}
                  >
                    <Icon
                      name={category.icon || 'pricetag'}
                      size={24}
                      color={selectedCategories.has(category.id) ? COLORS.primary : COLORS.textSecondary}
                    />
                    <Text
                      style={[
                        styles.categoryName,
                        selectedCategories.has(category.id) && styles.categoryNameSelected,
                      ]}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {category.name}
                    </Text>
                    {selectedCategories.has(category.id) && (
                      <Icon name="checkmark-circle" size={16} color={COLORS.primary} style={styles.checkmark} />
                    )}
                  </TouchableOpacity>
                  
                  {selectedCategories.has(category.id) && (
                    <TextInput
                      style={styles.amountInput}
                      placeholder="Amount"
                      keyboardType="numeric"
                      value={categoryAmounts[category.id] || ''}
                      onChangeText={(text) => handleCategoryAmountChange(category.id, text)}
                    />
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Available:</Text>
          <Text style={styles.summaryValue}>
            {formatDualAmount(availableAmount, bankAccounts.find(acc => acc.id === selectedBankAccount)?.unallocatedBalance_alt || 0, true)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>To Allocate:</Text>
          <Text style={[styles.summaryValue, styles.allocateValue]}>
            {(() => {
              // For plan mode, calculate based on selected plan allocations
              if (mode === 'plan' && selectedPlan) {
                const selectedAccount = bankAccounts.find(acc => acc.id === selectedBankAccount);
                const availableAmountAlt = selectedAccount?.unallocatedBalance_alt || 0;
                const baseAllocated = selectedPlan.allocations.reduce((sum: number, alloc: any) => 
                  sum + (alloc.allocation_percentage / 100) * availableAmount, 0);
                const altAllocated = selectedPlan.allocations.reduce((sum: number, alloc: any) => 
                  sum + (alloc.allocation_percentage / 100) * availableAmountAlt, 0);
                return formatDualAmount(baseAllocated, altAllocated, true);
              }
              // For category mode, use the calculated total
              const selectedAccount = bankAccounts.find(acc => acc.id === selectedBankAccount);
              const availableAmountAlt = selectedAccount?.unallocatedBalance_alt || 0;
              const altTotalAllocation = Array.from(selectedCategories).reduce((sum, catId) => {
                // For category mode, we approximate alt amount based on ratio
                const ratio = availableAmount > 0 ? (availableAmountAlt / availableAmount) : 0;
                return sum + ((parseFloat(categoryAmounts[catId]) || 0) * ratio);
              }, 0);
              return formatDualAmount(totalAllocation, altTotalAllocation, true);
            })()}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.summaryTotal]}>
          <Text style={styles.summaryTotalLabel}>Remaining:</Text>
          <Text style={[styles.summaryTotalValue, remaining < 0 && styles.overAllocation]}>
            {(() => {
              const selectedAccount = bankAccounts.find(acc => acc.id === selectedBankAccount);
              const availableAmountAlt = selectedAccount?.unallocatedBalance_alt || 0;
              const ratio = availableAmount > 0 ? (availableAmountAlt / availableAmount) : 0;
              const altRemaining = remaining * ratio;
              return formatDualAmount(remaining, altRemaining, true);
            })()}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.allocateButton, (loading || totalAllocation === 0) && styles.allocateButtonDisabled]}
        onPress={handleAllocate}
        disabled={loading || totalAllocation === 0}
      >
        <Icon name="git-branch" size={24} color="#fff" />
        <Text style={styles.allocateButtonText}>
          {loading ? 'Allocating...' : 'Allocate Budget'}
        </Text>
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modeSelector: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    gap: 8,
  },
  modeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  section: {
    backgroundColor: COLORS.surface,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  helpText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  accountCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    marginBottom: 12,
  },
  accountCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.primary + '10',
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  accountDetails: {
    marginLeft: 12,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  bankName: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  accountBalance: {
    alignItems: 'flex-end',
  },
  balanceLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  balanceAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.success,
  },
  planCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  planCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  allocationPreview: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  allocationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  allocationCategory: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  allocationAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 16,
  },
  categoryItem: {
    width: '31%',
  },
  categoryCard: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
    position: 'relative',
  },
  categoryCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  categoryName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 14,
  },
  categoryNameSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  checkmark: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  emptyCategories: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyCategoriesText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 4,
  },
  emptyCategoriesSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  amountInput: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 8,
    fontSize: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
    textAlign: 'center',
  },
  summary: {
    backgroundColor: COLORS.surface,
    padding: 16,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  allocateValue: {
    color: COLORS.primary,
  },
  summaryTotal: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  summaryTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.success,
  },
  overAllocation: {
    color: COLORS.danger,
  },
  allocateButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    gap: 8,
  },
  allocateButtonDisabled: {
    opacity: 0.5,
  },
  allocateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomPadding: {
    height: 32,
  },
});

export default AllocateBudgetScreen;
