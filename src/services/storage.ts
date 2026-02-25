import AsyncStorage from '@react-native-async-storage/async-storage';
import { Budget, EMI, BankLoan, PersonalDebt, Expense, Income, SavingsGoal } from '../types';

const STORAGE_KEYS = {
  BUDGETS: '@dsaver_budgets',
  EMIS: '@dsaver_emis',
  BANK_LOANS: '@dsaver_bank_loans',
  PERSONAL_DEBTS: '@dsaver_personal_debts',
  EXPENSES: '@dsaver_expenses',
  INCOMES: '@dsaver_incomes',
  SAVINGS_GOALS: '@dsaver_savings_goals',
};

export const StorageService = {
  // Budget operations
  async getBudgets(): Promise<Budget[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.BUDGETS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting budgets:', error);
      return [];
    }
  },

  async saveBudgets(budgets: Budget[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
    } catch (error) {
      console.error('Error saving budgets:', error);
    }
  },

  // EMI operations
  async getEMIs(): Promise<EMI[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EMIS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting EMIs:', error);
      return [];
    }
  },

  async saveEMIs(emis: EMI[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.EMIS, JSON.stringify(emis));
    } catch (error) {
      console.error('Error saving EMIs:', error);
    }
  },

  // Bank Loan operations
  async getBankLoans(): Promise<BankLoan[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.BANK_LOANS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting bank loans:', error);
      return [];
    }
  },

  async saveBankLoans(loans: BankLoan[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.BANK_LOANS, JSON.stringify(loans));
    } catch (error) {
      console.error('Error saving bank loans:', error);
    }
  },

  // Personal Debt operations
  async getPersonalDebts(): Promise<PersonalDebt[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PERSONAL_DEBTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting personal debts:', error);
      return [];
    }
  },

  async savePersonalDebts(debts: PersonalDebt[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PERSONAL_DEBTS, JSON.stringify(debts));
    } catch (error) {
      console.error('Error saving personal debts:', error);
    }
  },

  // Expense operations
  async getExpenses(): Promise<Expense[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting expenses:', error);
      return [];
    }
  },

  async saveExpenses(expenses: Expense[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
    } catch (error) {
      console.error('Error saving expenses:', error);
    }
  },

  // Income operations
  async getIncomes(): Promise<Income[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.INCOMES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting incomes:', error);
      return [];
    }
  },

  async saveIncomes(incomes: Income[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.INCOMES, JSON.stringify(incomes));
    } catch (error) {
      console.error('Error saving incomes:', error);
    }
  },

  // Savings Goal operations
  async getSavingsGoals(): Promise<SavingsGoal[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SAVINGS_GOALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting savings goals:', error);
      return [];
    }
  },

  async saveSavingsGoals(goals: SavingsGoal[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals));
    } catch (error) {
      console.error('Error saving savings goals:', error);
    }
  },

  // Clear all data
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  },
};
