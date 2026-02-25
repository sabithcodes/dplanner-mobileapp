import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT } from '../config/environment';

// Storage keys
const TOKEN_KEY = 'dsaver_auth_token';
const USER_KEY = 'dsaver_user';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expired or invalid - clear auth data
      console.log('Auth error detected, clearing stored credentials');
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (username: string, password: string) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data.token) {
      await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
    }
    return response.data;
  },

  register: async (data: {
    username: string;
    email: string;
    mobile: string;
    password: string;
    preferredCurrency?: string;
  }) => {
    const response = await api.post('/auth/register', data);
    if (response.data.token) {
      await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (data: { email?: string; mobile?: string; preferredCurrency?: string }) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.post('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },

  searchByEmail: async (email: string) => {
    const response = await api.get('/auth/search', { params: { email } });
    return response.data;
  },
};

// Budget API
export const budgetAPI = {
  getAll: async () => {
    const response = await api.get('/budgets');
    return response.data.budgets;
  },

  getSummary: async (period: string = 'monthly') => {
    const response = await api.get('/budgets/summary', { params: { period } });
    return response.data.budgets;
  },

  getById: async (id: number) => {
    const response = await api.get(`/budgets/${id}`);
    return response.data.budget;
  },

  create: async (budget: any) => {
    const response = await api.post('/budgets', budget);
    return response.data.budget;
  },

  update: async (id: number, budget: any) => {
    const response = await api.put(`/budgets/${id}`, budget);
    return response.data.budget;
  },

  delete: async (id: number) => {
    await api.delete(`/budgets/${id}`);
  },
};

// Expense API
export const expenseAPI = {
  getAll: async (filters?: { category?: string; startDate?: string; endDate?: string; limit?: number }) => {
    const response = await api.get('/expenses', { params: filters });
    return response.data.expenses;
  },

  getById: async (id: number) => {
    const response = await api.get(`/expenses/${id}`);
    return response.data.expense;
  },

  getStatistics: async (period: 'week' | 'month' | 'year' = 'month') => {
    const response = await api.get('/expenses/statistics', { params: { period } });
    return response.data;
  },

  create: async (expense: any) => {
    const response = await api.post('/expenses', expense);
    return response.data.expense;
  },

  update: async (id: number, expense: any) => {
    const response = await api.put(`/expenses/${id}`, expense);
    return response.data.expense;
  },

  delete: async (id: number) => {
    await api.delete(`/expenses/${id}`);
  },
};

// Loan/EMI/Debt API
export const loanAPI = {
  // EMIs
  getAllEMIs: async (status?: string) => {
    const response = await api.get('/loans/emis', { params: { status } });
    return response.data.emis;
  },

  createEMI: async (emi: any) => {
    const response = await api.post('/loans/emis', emi);
    return response.data.emi;
  },

  updateEMIPayment: async (id: number, paidMonths: number) => {
    const response = await api.put(`/loans/emis/${id}/payment`, { paidMonths });
    return response.data.emi;
  },

  deleteEMI: async (id: number) => {
    await api.delete(`/loans/emis/${id}`);
  },

  // Bank Loans
  getAllBankLoans: async (status?: string, loanType?: string) => {
    const response = await api.get('/loans/bank-loans', { params: { status, loanType } });
    return response.data.loans;
  },

  createBankLoan: async (loan: any) => {
    const response = await api.post('/loans/bank-loans', loan);
    return response.data.loan;
  },

  updateBankLoanPayment: async (id: number, paidMonths: number) => {
    const response = await api.put(`/loans/bank-loans/${id}/payment`, { paidMonths });
    return response.data.loan;
  },

  deleteBankLoan: async (id: number) => {
    await api.delete(`/loans/bank-loans/${id}`);
  },

  // Personal Debts
  getAllDebts: async (status?: string, priority?: string) => {
    const response = await api.get('/loans/debts', { params: { status, priority } });
    return response.data.debts;
  },

  createDebt: async (debt: any) => {
    const response = await api.post('/loans/debts', debt);
    return response.data.debt;
  },

  updateDebtPayment: async (id: number, paidAmount: number) => {
    const response = await api.put(`/loans/debts/${id}/payment`, { paidAmount });
    return response.data.debt;
  },

  deleteDebt: async (id: number) => {
    await api.delete(`/loans/debts/${id}`);
  },
};

// Currency API
export const currencyAPI = {
  getRates: async () => {
    const response = await api.get('/currency/rates');
    return response.data.rates;
  },

  convert: async (amount: number, fromCurrency: string, toCurrency: string) => {
    const response = await api.get('/currency/convert', {
      params: { amount, fromCurrency, toCurrency },
    });
    return response.data;
  },

  updateRate: async (fromCurrency: string, toCurrency: string, rate: number) => {
    const response = await api.put('/currency/rates', { fromCurrency, toCurrency, rate });
    return response.data;
  },

  refreshRates: async () => {
    const response = await api.post('/currency/refresh');
    return response.data;
  },

  getHistory: async (fromCurrency: string, toCurrency: string) => {
    const response = await api.get('/currency/history', { params: { fromCurrency, toCurrency } });
    return response.data.history;
  },
};

// Admin API
export const adminAPI = {
  getAllUsers: async (params?: { role?: string; search?: string; limit?: number; offset?: number }) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getUserById: async (id: number) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  updateUserRole: async (id: number, role: 'user' | 'admin') => {
    const response = await api.put(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  deleteUser: async (id: number) => {
    await api.delete(`/admin/users/${id}`);
  },

  getStatistics: async () => {
    const response = await api.get('/admin/statistics');
    return response.data;
  },

  getActivityReport: async (startDate?: string, endDate?: string) => {
    const response = await api.get('/admin/reports/activity', { params: { startDate, endDate } });
    return response.data.report;
  },
};

// Category API
export const categoryAPI = {
  getAll: async () => {
    // Add cache-busting timestamp to prevent stale data
    const response = await api.get('/categories', {
      params: { _t: Date.now() },
      headers: { 'Cache-Control': 'no-cache' }
    });
    return response.data.categories;
  },

  create: async (category: { name: string; type: 'expense' | 'income'; icon: string; color: string }) => {
    const response = await api.post('/categories', category);
    return response.data.category;
  },

  update: async (id: number, category: { name: string; icon: string; color: string }) => {
    const response = await api.put(`/categories/${id}`, category);
    return response.data.category;
  },

  delete: async (id: number) => {
    await api.delete(`/categories/${id}`);
  },
};

// Group API
export const groupAPI = {
  // Group management
  getAll: async (month?: number, year?: number) => {
    const params: any = {};
    if (month !== undefined && year !== undefined) {
      params.month = month;
      params.year = year;
    }
    const response = await api.get('/groups', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/groups/${id}`);
    return response.data;
  },

  create: async (data: { name: string; description?: string; currency?: string; inviteEmails?: string[] }) => {
    const response = await api.post('/groups', data);
    return response.data;
  },

  update: async (id: number, data: { name: string; description?: string; currency?: string }) => {
    const response = await api.put(`/groups/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    await api.delete(`/groups/${id}`);
  },

  leave: async (id: number) => {
    const response = await api.post(`/groups/${id}/leave`);
    return response.data;
  },

  removeMember: async (groupId: number, memberId: number) => {
    await api.delete(`/groups/${groupId}/members/${memberId}`);
  },

  // Invitations
  sendInvitation: async (groupId: number, email: string) => {
    const response = await api.post('/groups/invitations/send', { groupId, email });
    return response.data;
  },

  getPendingInvitations: async () => {
    const response = await api.get('/groups/invitations/pending');
    return response.data;
  },

  acceptInvitation: async (invitationId: number) => {
    const response = await api.post(`/groups/invitations/${invitationId}/accept`);
    return response.data;
  },

  rejectInvitation: async (invitationId: number) => {
    const response = await api.post(`/groups/invitations/${invitationId}/reject`);
    return response.data;
  },

  getGroupInvitations: async (groupId: number) => {
    const response = await api.get(`/groups/${groupId}/invitations`);
    return response.data;
  },

  cancelInvitation: async (invitationId: number) => {
    await api.delete(`/groups/invitations/${invitationId}`);
  },

  // Group expenses
  createExpense: async (data: {
    groupId: number;
    title: string;
    description?: string;
    totalAmount: number;
    totalAmountAlt?: number;
    currency: string;
    category: string;
    paymentMethod: string;
    date: string;
    splitWith: number[];
  }) => {
    const response = await api.post('/groups/expenses', data);
    return response.data;
  },

  getExpenses: async (groupId: number) => {
    const response = await api.get(`/groups/${groupId}/expenses`);
    return response.data;
  },

  getUserSplitExpenses: async (groupId: number) => {
    const response = await api.get(`/groups/${groupId}/expenses/user`);
    return response.data;
  },

  settleSplit: async (splitId: number) => {
    const response = await api.post(`/groups/expenses/${splitId}/settle`);
    return response.data;
  },

  deleteExpense: async (expenseId: number) => {
    await api.delete(`/groups/expenses/${expenseId}`);
  },

  // Reports
  getReport: async (groupId: number, month?: number, year?: number) => {
    const params: any = {};
    if (month !== undefined && year !== undefined) {
      params.month = month;
      params.year = year;
    }
    const response = await api.get(`/groups/${groupId}/report`, { params });
    return response.data;
  },

  getMemberBalance: async (groupId: number, memberId: number) => {
    const response = await api.get(`/groups/${groupId}/members/${memberId}/balance`);
    return response.data;
  },

  getSummary: async (groupId: number) => {
    const response = await api.get(`/groups/${groupId}/summary`);
    return response.data;
  },
};

// Bank Account API
export const bankAccountAPI = {
  getAll: async (isActive?: boolean) => {
    const params = isActive !== undefined ? { isActive } : {};
    const response = await api.get('/bank/accounts', { params });
    return response.data.accounts;
  },

  getById: async (id: number) => {
    const response = await api.get(`/bank/accounts/${id}`);
    return response.data.account;
  },

  getSummary: async (id: number) => {
    const response = await api.get(`/bank/accounts/${id}/summary`);
    return response.data;
  },

  create: async (account: {
    accountName: string;
    accountNumber?: string;
    bankName: string;
    accountType?: 'savings' | 'current' | 'wallet' | 'cash' | 'other';
    initialBalance?: number;
    initialBalance_alt?: number;
    currency?: string;
    isDefault?: boolean;
    notes?: string;
  }) => {
    const response = await api.post('/bank/accounts', account);
    return response.data.account;
  },

  update: async (id: number, account: {
    accountName?: string;
    accountNumber?: string;
    bankName?: string;
    accountType?: 'savings' | 'current' | 'wallet' | 'cash' | 'other';
    isDefault?: boolean;
    isActive?: boolean;
    notes?: string;
  }) => {
    const response = await api.put(`/bank/accounts/${id}`, account);
    return response.data.account;
  },

  delete: async (id: number) => {
    await api.delete(`/bank/accounts/${id}`);
  },

  setDefault: async (id: number) => {
    const response = await api.put(`/bank/accounts/${id}/set-default`);
    return response.data;
  },

  getTransactions: async (id: number) => {
    const response = await api.get(`/bank/accounts/${id}/transactions`);
    return response.data.transactions;
  },
};

export { API_BASE_URL, TOKEN_KEY, USER_KEY };
export default api;
