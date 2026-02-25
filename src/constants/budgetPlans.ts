/**
 * Budget Plan Templates for Auto-Budgeting
 * 
 * Common budgeting rules for automatic budget distribution
 */

export interface BudgetPlanRule {
  id: string;
  name: string;
  description: string;
  distribution: {
    needs: number;      // Essential expenses (%)
    wants: number;      // Non-essential expenses (%)
    savings: number;    // Savings & investments (%)
  };
}

export const BUDGET_PLANS: BudgetPlanRule[] = [
  {
    id: '50-30-20',
    name: '50/30/20 Rule',
    description: '50% Needs, 30% Wants, 20% Savings',
    distribution: {
      needs: 50,
      wants: 30,
      savings: 20,
    },
  },
  {
    id: '70-20-10',
    name: '70/20/10 Rule',
    description: '70% Needs, 20% Wants, 10% Savings',
    distribution: {
      needs: 70,
      wants: 20,
      savings: 10,
    },
  },
  {
    id: '80-20',
    name: '80/20 Rule',
    description: '80% Spending, 20% Savings',
    distribution: {
      needs: 80,
      wants: 0,
      savings: 20,
    },
  },
  {
    id: '60-30-10',
    name: '60/30/10 Rule',
    description: '60% Needs, 30% Wants, 10% Savings',
    distribution: {
      needs: 60,
      wants: 30,
      savings: 10,
    },
  },
  {
    id: '50-20-30',
    name: '50/20/30 Rule (Aggressive Savings)',
    description: '50% Needs, 20% Wants, 30% Savings',
    distribution: {
      needs: 50,
      wants: 20,
      savings: 30,
    },
  },
];

export const INCOME_TYPES = [
  { id: 'salary', name: 'Salary', icon: 'briefcase-outline' },
  { id: 'bonus', name: 'Bonus', icon: 'gift-outline' },
  { id: 'freelance', name: 'Freelance', icon: 'laptop-outline' },
  { id: 'investment', name: 'Investment', icon: 'trending-up-outline' },
  { id: 'rental', name: 'Rental Income', icon: 'home-outline' },
  { id: 'business', name: 'Business', icon: 'business-outline' },
  { id: 'other', name: 'Other', icon: 'cash-outline' },
];

export const BUDGET_CATEGORIES = {
  NEEDS: [
    'Housing',
    'Utilities',
    'Groceries',
    'Transportation',
    'Insurance',
    'Healthcare',
    'Debt Payments',
  ],
  WANTS: [
    'Entertainment',
    'Dining Out',
    'Shopping',
    'Hobbies',
    'Subscriptions',
    'Travel',
    'Personal Care',
  ],
  SAVINGS: [
    'Emergency Fund',
    'Retirement',
    'Investments',
    'Savings Goals',
  ],
};

export default BUDGET_PLANS;
