import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { Income, BankAccount } from '../types';
import { useCurrency, Currency } from '../contexts/CurrencyContext';
import { CurrencyAmountInput } from '../components/CurrencyAmountInput';
import api, { categoryAPI, bankAccountAPI } from '../services/api';

interface AddIncomeScreenProps {
  navigation: any;
}

const AddIncomeScreen: React.FC<AddIncomeScreenProps> = ({ navigation }) => {
  const { baseCurrency, convertAndStore, formatAmount } = useCurrency();
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(baseCurrency);
  const [selectedType, setSelectedType] = useState<string>('salary');
  const [isRecurring, setIsRecurring] = useState(true);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [incomeCategories, setIncomeCategories] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>('');

  // Fetch income categories and bank accounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch income categories
        const categories = await categoryAPI.getAll();
        const incomeCats = categories.filter((cat: any) => cat.type === 'income');
        // Remove duplicates based on ID
        const uniqueIncomeCats = incomeCats.filter((cat: any, index: number, self: any[]) =>
          index === self.findIndex((c: any) => c.id === cat.id)
        );
        setIncomeCategories(uniqueIncomeCats);
        if (uniqueIncomeCats.length > 0) {
          setSelectedType(uniqueIncomeCats[0].name);
        }

        // Fetch bank accounts
        const accounts = await bankAccountAPI.getAll(true); // Only active accounts
        setBankAccounts(accounts);
        // Auto-select default account
        const defaultAccount = accounts.find((acc: BankAccount) => acc.isDefault);
        if (defaultAccount) {
          setSelectedBankAccount(defaultAccount.id);
        } else if (accounts.length > 0) {
          setSelectedBankAccount(accounts[0].id);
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
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!source.trim() || !amount || parseFloat(amount) <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please enter valid income details',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    if (!selectedBankAccount) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please select a bank account',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);

    try {
      const amountValue = parseFloat(amount);
      const { amountInBase, amountInAlt } = convertAndStore(amountValue, selectedCurrency);

      const incomeData: Partial<Income> = {
        source: source.trim(),
        amount: amountInBase,
        amount_alt: amountInAlt,
        currency: baseCurrency,
        date: new Date().toISOString(),
        category: selectedType,
        type: selectedType as any,
        isRecurring,
        description: description.trim(),
        bankAccountId: selectedBankAccount,
      };

      // Save income
      await api.post('/income', incomeData);

      Toast.show({
        type: 'success',
        text1: 'Income Added!',
        text2: `${formatAmount(amountValue, selectedCurrency)} added to your account. Go to Budget screen to allocate funds.`,
        position: 'top',
        visibilityTime: 4000,
      });
      
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      console.error('Error adding income:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'Failed to add income',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (name: string) => {
    const category = incomeCategories.find(c => c.name === name);
    return category?.icon || 'cash-outline';
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Income Details</Text>
        
        <Text style={styles.label}>Source Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Monthly Salary, Year-end Bonus"
          value={source}
          onChangeText={setSource}
          placeholderTextColor={COLORS.textSecondary}
        />

        <CurrencyAmountInput
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
          showConversion={true}
        />

        <Text style={styles.label}>Income Type</Text>
        {incomeCategories.length === 0 ? (
          <View style={styles.noCategoriesContainer}>
            <Text style={styles.noCategoriesText}>No income categories found</Text>
            <TouchableOpacity 
              style={styles.addCategoryButton}
              onPress={() => navigation.navigate('Categories')}
            >
              <Text style={styles.addCategoryButtonText}>+ Add Categories</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.typeGrid}>
            {incomeCategories.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeCard,
                  selectedType === type.name && styles.typeCardSelected,
                ]}
                onPress={() => setSelectedType(type.name)}
              >
                <Icon
                  name={type.icon}
                  size={24}
                  color={selectedType === type.name ? COLORS.primary : COLORS.textSecondary}
                />
                <Text
                  style={[
                    styles.typeName,
                    selectedType === type.name && styles.typeNameSelected,
                  ]}
                >
                  {type.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.toggleContainer}
          onPress={() => setIsRecurring(!isRecurring)}
        >
          <Icon
            name={isRecurring ? 'checkbox' : 'square-outline'}
            size={24}
            color={COLORS.primary}
          />
          <Text style={styles.toggleText}>Recurring Income</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Description (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Add any notes..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          placeholderTextColor={COLORS.textSecondary}
        />

        <Text style={styles.label}>Bank Account</Text>
        {bankAccounts.length === 0 ? (
          <View style={styles.noBankAccountsContainer}>
            <Text style={styles.noBankAccountsText}>No bank accounts found</Text>
            <TouchableOpacity 
              style={styles.addAccountButton}
              onPress={() => navigation.navigate('BankAccounts')}
            >
              <Text style={styles.addAccountButtonText}>+ Add Bank Account</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.bankAccountsGrid}>
            {bankAccounts.map((account) => (
              <TouchableOpacity
                key={account.id}
                style={[
                  styles.bankAccountCard,
                  selectedBankAccount === account.id && styles.bankAccountCardSelected,
                ]}
                onPress={() => setSelectedBankAccount(account.id)}
              >
                <View style={styles.bankAccountHeader}>
                  <Icon
                    name={selectedBankAccount === account.id ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={COLORS.primary}
                  />
                  <View style={styles.bankAccountInfo}>
                    <Text
                      style={[
                        styles.bankAccountName,
                        selectedBankAccount === account.id && styles.bankAccountNameSelected,
                      ]}
                    >
                      {account.accountName}
                    </Text>
                    <Text style={styles.bankAccountBank}>{account.bankName}</Text>
                  </View>
                </View>
                {account.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <TouchableOpacity
        style={[styles.saveButton, loading && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={loading}
      >
        <Icon name="checkmark-circle" size={24} color="#fff" />
        <Text style={styles.saveButtonText}>
          {loading ? 'Saving...' : 'Save Income'}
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
  section: {
    backgroundColor: COLORS.surface,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  sectionHeaderLeft: {
    flex: 1,
  },
  createPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  createPlanText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeCard: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  typeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  typeName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  typeNameSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  toggleText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 8,
  },
  planCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  planCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surface,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  planInfo: {
    flex: 1,
    marginLeft: 12,
  },
  planName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  customBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.success,
    textTransform: 'uppercase',
  },
  planDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  distributionPreview: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  distributionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  distributionLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  distributionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 32,
  },
  noCategoriesContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  noCategoriesText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  addCategoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  addCategoryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  noBankAccountsContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  noBankAccountsText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  addAccountButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  addAccountButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  bankAccountsGrid: {
    gap: 12,
  },
  bankAccountCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  bankAccountCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.primary + '10',
  },
  bankAccountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bankAccountInfo: {
    marginLeft: 12,
    flex: 1,
  },
  bankAccountName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  bankAccountNameSelected: {
    color: COLORS.primary,
  },
  bankAccountBank: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  defaultBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.success,
  },
});

export default AddIncomeScreen;
