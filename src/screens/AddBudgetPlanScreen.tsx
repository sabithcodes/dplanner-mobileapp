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
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { CustomLoader } from '../components/CustomLoader';
import { useCurrency } from '../contexts/CurrencyContext';
import api, { categoryAPI } from '../services/api';

interface CategoryAllocation {
  id: number;
  name: string;
  icon: string;
  color: string;
  percentage: string;
}

const AddBudgetPlanScreen = ({ navigation }: any) => {
  const { baseCurrency, alternativeCurrency, convertAmount, formatAmount } = useCurrency();
  const [planName, setPlanName] = useState('');
  const [sampleAmount, setSampleAmount] = useState('');
  const [sampleAmountCurrency, setSampleAmountCurrency] = useState<'base' | 'alt'>('base');
  const [previewCurrency, setPreviewCurrency] = useState<'base' | 'alt'>('base');
  const [categories, setCategories] = useState<CategoryAllocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await categoryAPI.getAll();
      const expenseCategories = data
        .filter((cat: any) => cat.type === 'expense')
        .filter((cat: any, index: number, self: any[]) =>
          index === self.findIndex((c: any) => c.id === cat.id)
        );
      
      setCategories(expenseCategories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        percentage: '',
      })));
    } catch (error) {
      console.error('Load categories error:', error);
      Alert.alert('Error', 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const updateCategoryPercentage = (id: number, value: string) => {
    setCategories(prev => 
      prev.map(cat => 
        cat.id === id ? { ...cat, percentage: value } : cat
      )
    );
  };

  const handleCurrencySwitch = () => {
    const newCurrency = previewCurrency === 'base' ? 'alt' : 'base';
    
    // Convert the sample amount to the new currency
    if (sampleAmount && parseFloat(sampleAmount) > 0) {
      const currentAmount = parseFloat(sampleAmount);
      let convertedAmount;
      
      if (newCurrency === 'alt') {
        // Converting from base to alt
        convertedAmount = convertAmount(currentAmount, baseCurrency, alternativeCurrency);
      } else {
        // Converting from alt to base
        convertedAmount = convertAmount(currentAmount, alternativeCurrency, baseCurrency);
      }
      
      setSampleAmount(convertedAmount.toFixed(2));
    }
    
    setPreviewCurrency(newCurrency);
    setSampleAmountCurrency(newCurrency);
  };

  const totalPercentage = categories.reduce(
    (sum, cat) => sum + (parseFloat(cat.percentage) || 0), 
    0
  );

  const isValid = totalPercentage > 0 && totalPercentage <= 100 && planName.trim() !== '';
  const hasAllocations = categories.some(cat => parseFloat(cat.percentage) > 0);
  const unallocatedPercentage = 100 - totalPercentage;

  const handleSave = async () => {
    if (!planName.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please enter a plan name',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    if (!hasAllocations) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please allocate at least one category',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    if (totalPercentage > 100) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Total percentage cannot exceed 100%',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    if (totalPercentage === 0) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please allocate at least 1% to categories',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    setSaving(true);
    try {
      const allocations = categories
        .filter(cat => parseFloat(cat.percentage) > 0)
        .map(cat => ({
          category_id: cat.id,
          allocation_percentage: parseFloat(cat.percentage),
        }));

      console.log('=== CREATE BUDGET PLAN ===');
      console.log('Plan name:', planName.trim());
      console.log('Allocations:', JSON.stringify(allocations, null, 2));
      console.log('Total percentage:', totalPercentage);

      const payload = {
        name: planName.trim(),
        allocations,
        is_custom: true,
      };

      console.log('Sending payload:', JSON.stringify(payload, null, 2));

      await api.post('/budget-plans', payload);

      const successMessage = unallocatedPercentage > 0 
        ? `Budget plan created! ${unallocatedPercentage.toFixed(0)}% will remain unallocated.`
        : 'Budget plan created successfully';

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: successMessage,
        position: 'top',
        visibilityTime: 3000,
      });

      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      console.error('Error creating budget plan:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);
      
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to create budget plan';
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <CustomLoader size={48} color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (categories.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.emptyContainer}>
          <Icon name="pricetags-outline" size={64} color={COLORS.textLight} />
          <Text style={styles.emptyText}>No categories found</Text>
          <Text style={styles.emptySubtext}>Please create expense categories first</Text>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => navigation.navigate('Categories')}
          >
            <Text style={styles.createButtonText}>Create Categories</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Fixed Header Section */}
      <View style={styles.fixedHeader}>
        {/* Plan Name & Sample Amount Row */}
        <View style={styles.compactRow}>
          <View style={styles.compactInputGroup}>
            <Text style={styles.compactLabel}>Plan Name *</Text>
            <TextInput
              style={styles.compactInput}
              placeholder="Budget name"
              value={planName}
              onChangeText={setPlanName}
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>
          
          <View style={styles.compactInputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.compactLabel}>Sample</Text>
              <TouchableOpacity 
                style={styles.miniCurrencySwitcher}
                onPress={handleCurrencySwitch}
              >
                <Text style={styles.miniCurrencyText}>
                  {previewCurrency === 'base' ? baseCurrency : alternativeCurrency}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.compactAmountInput}>
              <Text style={styles.miniCurrencySymbol}>
                {previewCurrency === 'base' ? '₹' : 'AED '}
              </Text>
              <TextInput
                style={styles.compactAmountField}
                placeholder="0"
                value={sampleAmount}
                onChangeText={setSampleAmount}
                keyboardType="decimal-pad"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>
          </View>
        </View>

        {/* Compact Total Allocation */}
        <View style={[
          styles.compactAllocationCard,
          isValid && styles.compactAllocationCardValid,
          !isValid && totalPercentage > 100 && styles.compactAllocationCardError
        ]}>
          <View style={styles.compactAllocationContent}>
            <View style={styles.allocationTextGroup}>
              <Text style={styles.compactAllocationLabel}>Allocated</Text>
              <Text style={[
                styles.compactAllocationPercentage,
                isValid && styles.allocationPercentageValid,
                totalPercentage > 100 && styles.allocationPercentageError
              ]}>
                {totalPercentage.toFixed(1)}%
              </Text>
            </View>
            
            {unallocatedPercentage > 0 && (
              <View style={styles.unallocatedGroup}>
                <Text style={styles.unallocatedLabel}>Unallocated</Text>
                <Text style={styles.unallocatedPercentage}>
                  {unallocatedPercentage.toFixed(1)}%
                </Text>
              </View>
            )}
            
            {sampleAmount && parseFloat(sampleAmount) > 0 && (
              <View style={styles.compactPreview}>
                <Text style={styles.compactPreviewLabel}>Allocated</Text>
                <Text style={styles.compactPreviewValue}>
                  {previewCurrency === 'base' ? '₹' : 'AED '} {((parseFloat(sampleAmount) * totalPercentage) / 100).toFixed(2)}
                </Text>
              </View>
            )}
            
            {isValid ? (
              <Icon name="checkmark-circle" size={20} color={COLORS.success} />
            ) : totalPercentage > 100 ? (
              <Text style={styles.compactError}>
                +{(totalPercentage - 100).toFixed(0)}%
              </Text>
            ) : null}
          </View>
        </View>

        {/* Minimal Divider */}
        <Text style={styles.miniSectionTitle}>Categories</Text>
      </View>

      {/* Scrollable Categories Section */}
      <ScrollView 
        style={styles.categoriesScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => {
          const inputAmount = parseFloat(sampleAmount) || 0;
          const categoryAmount = (inputAmount * (parseFloat(category.percentage) || 0)) / 100;
          const currencySymbol = previewCurrency === 'base' ? '₹' : 'AED ';
          const hasPercentage = category.percentage && parseFloat(category.percentage) > 0;
          
          return (
            <View key={category.id} style={[
              styles.categoryRow,
              hasPercentage && styles.categoryRowActive
            ]}>
              <View style={styles.categoryInfo}>
                <View style={[styles.iconContainer, { backgroundColor: category.color }]}>
                  <Icon name={category.icon} size={20} color="#fff" />
                </View>
                <View style={styles.categoryNameContainer}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                  {sampleAmount && hasPercentage && (
                    <Text style={styles.categoryPreviewAmount}>
                      {currencySymbol} {categoryAmount.toFixed(2)}
                    </Text>
                  )}
                </View>
              </View>
              <View style={[
                styles.percentageInput,
                hasPercentage && styles.percentageInputActive
              ]}>
                <TextInput
                  style={styles.percentageField}
                  placeholder="0"
                  value={category.percentage}
                  onChangeText={(value) => updateCategoryPercentage(category.id, value)}
                  keyboardType="decimal-pad"
                  placeholderTextColor={COLORS.textSecondary}
                />
                <Text style={styles.percentageSymbol}>%</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Fixed Footer Button */}
      <View style={styles.fixedFooter}>
        <TouchableOpacity
          style={[styles.saveButton, !isValid && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving || !isValid}
        >
          {saving ? (
            <CustomLoader size={24} color="#fff" />
          ) : (
            <>
              <Icon name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Create Budget Plan</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  fixedHeader: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  compactRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  compactInputGroup: {
    flex: 1,
  },
  compactLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  compactInput: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  miniCurrencySwitcher: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  miniCurrencyText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.primary,
  },
  compactAmountInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
  },
  miniCurrencySymbol: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: 4,
  },
  compactAmountField: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    padding: 10,
  },
  headerSection: {
    marginBottom: 16,
  },
  headerLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 24,
    backgroundColor: COLORS.primary + '10',
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 18,
  },
  exampleCard: {
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  exampleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  categorySection: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  percentageInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    width: 90,
  },
  percentageInputActive: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary,
  },
  percentageField: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    padding: 10,
    textAlign: 'right',
  },
  percentageSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: 2,
  },
  totalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  totalCardError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.danger + '10',
  },
  totalLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  totalPercentage: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalPercentageValid: {
    color: COLORS.success,
  },
  totalPercentageError: {
    color: COLORS.danger,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.danger,
    marginTop: 4,
  },
  validBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  validText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.success,
  },
  totalAmountPreview: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    width: '100%',
    alignItems: 'center',
  },
  totalAmountLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  totalAmountValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  fixedFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: 16,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 5,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.border,
    opacity: 0.6,
    shadowOpacity: 0,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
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
  },
  createButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.border,
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalBadgeValid: {
    backgroundColor: COLORS.success + '20',
    color: COLORS.success,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryRowActive: {
    backgroundColor: COLORS.primary + '08',
    borderColor: COLORS.primary + '30',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
    marginRight: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryNameContainer: {
    flex: 1,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  categoryPreviewAmount: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.success,
  },
  sampleAmountCard: {
    marginBottom: 16,
    backgroundColor: COLORS.success + '08',
    borderWidth: 1,
    borderColor: COLORS.success + '30',
  },
  sampleAmountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  currencySwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 4,
  },
  currencySwitcherText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  sampleAmountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: 8,
  },
  sampleAmountInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    padding: 14,
  },
  compactAllocationCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  compactAllocationCardValid: {
    backgroundColor: COLORS.success + '08',
    borderColor: COLORS.success,
  },
  compactAllocationCardError: {
    backgroundColor: COLORS.danger + '05',
    borderColor: COLORS.danger,
  },
  compactAllocationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  allocationTextGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  unallocatedGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: COLORS.warning + '15',
    borderRadius: 8,
  },
  unallocatedLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.warning,
    textTransform: 'uppercase',
  },
  unallocatedPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.warning,
  },
  compactAllocationLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  compactAllocationPercentage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  compactPreview: {
    alignItems: 'flex-end',
  },
  compactPreviewLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  compactPreviewValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  compactError: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.danger,
  },
  miniSectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  totalAllocationCard: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 18,
    marginTop: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  totalAllocationCardValid: {
    backgroundColor: COLORS.success + '10',
    borderColor: COLORS.success,
  },
  totalAllocationCardError: {
    backgroundColor: COLORS.danger + '08',
    borderColor: COLORS.danger,
  },
  allocationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  allocationLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  allocationValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  allocationPercentage: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  allocationPercentageValid: {
    color: COLORS.success,
  },
  allocationPercentageError: {
    color: COLORS.danger,
  },
  checkIcon: {
    marginTop: 4,
  },
  allocationError: {
    fontSize: 12,
    color: COLORS.danger,
    marginTop: 8,
    fontWeight: '500',
  },
  samplePreview: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  samplePreviewLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  samplePreviewValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  sectionDivider: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  categorySectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  categorySectionSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  categoriesScrollView: {
    flex: 1,
  },
  categoriesContent: {
    padding: 16,
    paddingBottom: 100,
  },
});

export default AddBudgetPlanScreen;
