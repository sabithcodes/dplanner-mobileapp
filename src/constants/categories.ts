export const EXPENSE_CATEGORIES = [
  // NEEDS Categories
  { id: '1', name: 'Housing', icon: 'home', color: '#EF4444' },
  { id: '2', name: 'Utilities', icon: 'flash', color: '#F59E0B' },
  { id: '3', name: 'Groceries', icon: 'cart', color: '#10B981' },
  { id: '4', name: 'Transportation', icon: 'car', color: '#3B82F6' },
  { id: '5', name: 'Insurance', icon: 'shield-checkmark', color: '#6366F1' },
  { id: '6', name: 'Healthcare', icon: 'medical', color: '#EC4899' },
  { id: '7', name: 'Debt Payments', icon: 'card', color: '#8B5CF6' },
  
  // WANTS Categories
  { id: '8', name: 'Entertainment', icon: 'game-controller', color: '#A78BFA' },
  { id: '9', name: 'Dining Out', icon: 'restaurant', color: '#F59E0B' },
  { id: '10', name: 'Shopping', icon: 'bag-handle', color: '#EC4899' },
  { id: '11', name: 'Hobbies', icon: 'color-palette', color: '#14B8A6' },
  { id: '12', name: 'Subscriptions', icon: 'repeat', color: '#8B5CF6' },
  { id: '13', name: 'Travel', icon: 'airplane', color: '#3B82F6' },
  { id: '14', name: 'Personal Care', icon: 'cut', color: '#F472B6' },
  
  // SAVINGS Categories
  { id: '15', name: 'Emergency Fund', icon: 'warning', color: '#EF4444' },
  { id: '16', name: 'Retirement', icon: 'time', color: '#10B981' },
  { id: '17', name: 'Investments', icon: 'trending-up', color: '#8B5CF6' },
  { id: '18', name: 'Savings Goals', icon: 'trophy', color: '#F59E0B' },
  
  // OTHER
  { id: '19', name: 'Education', icon: 'school', color: '#14B8A6' },
  { id: '20', name: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

export const INCOME_CATEGORIES = [
  { id: '1', name: 'Salary', icon: 'cash', color: '#10B981' },
  { id: '2', name: 'Business', icon: 'briefcase', color: '#8B5CF6' },
  { id: '3', name: 'Investment', icon: 'trending-up', color: '#3B82F6' },
  { id: '4', name: 'Freelance', icon: 'laptop', color: '#F59E0B' },
  { id: '5', name: 'Rental', icon: 'home', color: '#14B8A6' },
  { id: '6', name: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

export const PAYMENT_METHODS = [
  { id: '1', name: 'Cash', icon: 'cash' },
  { id: '2', name: 'Credit Card', icon: 'card' },
  { id: '3', name: 'Debit Card', icon: 'card' },
  { id: '4', name: 'UPI', icon: 'phone-portrait' },
  { id: '5', name: 'Net Banking', icon: 'globe' },
  { id: '6', name: 'Wallet', icon: 'wallet' },
];

export const LOAN_TYPES = [
  'Home Loan',
  'Car Loan',
  'Personal Loan',
  'Education Loan',
  'Business Loan',
  'Gold Loan',
  'Other',
];

export const BUDGET_PERIODS = ['weekly', 'monthly', 'yearly'];

export const PRIORITY_LEVELS = [
  { value: 'high', label: 'High', color: '#EF4444' },
  { value: 'medium', label: 'Medium', color: '#F59E0B' },
  { value: 'low', label: 'Low', color: '#10B981' },
];
