export type Currency = 'INR' | 'AED';

export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  // Android-safe currency formatting without Intl
  const absAmount = Math.abs(amount);
  const parts = absAmount.toFixed(2).split('.');
  const integerPart = parts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
  const symbol = currency === 'AED' ? 'AED' : '₹';
  const sign = amount < 0 ? '-' : '';
  // Add space after AED, no space for INR
  return currency === 'AED' 
    ? `${sign}${symbol} ${integerPart}`
    : `${sign}${symbol}${integerPart}`;
};

export const formatCurrencyWithBoth = (
  amount: number,
  baseCurrency: Currency,
  conversionRate: number,
  showBoth: boolean = true
): string => {
  const baseFormatted = formatCurrency(amount, baseCurrency);
  
  if (!showBoth) return baseFormatted;
  
  const targetCurrency: Currency = baseCurrency === 'INR' ? 'AED' : 'INR';
  const convertedAmount = baseCurrency === 'INR' 
    ? amount / conversionRate 
    : amount * conversionRate;
  
  const convertedFormatted = formatCurrency(convertedAmount, targetCurrency);
  
  return `${baseFormatted} (${convertedFormatted})`;
};

export const convertCurrency = (
  amount: number,
  fromCurrency: Currency,
  toCurrency: Currency,
  rate: number
): number => {
  if (fromCurrency === toCurrency) return amount;
  
  if (fromCurrency === 'AED' && toCurrency === 'INR') {
    return amount * rate;
  } else if (fromCurrency === 'INR' && toCurrency === 'AED') {
    return amount / rate;
  }
  
  return amount;
};

export const formatDate = (date: string): string => {
  // Android-safe date formatting
  const d = new Date(date);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
};

export const formatShortDate = (date: string): string => {
  // Android-safe short date formatting
  const d = new Date(date);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const month = months[d.getMonth()];
  return `${day} ${month}`;
};

export const getMonthName = (monthIndex: number): string => {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  return months[monthIndex];
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const isToday = (date: string): boolean => {
  const today = new Date();
  const d = new Date(date);
  return d.toDateString() === today.toDateString();
};

export const isOverdue = (date: string): boolean => {
  const today = new Date();
  const d = new Date(date);
  return d < today && !isToday(date);
};

export const calculatePercentage = (current: number, total: number): number => {
  if (total === 0) return 0;
  return Math.min((current / total) * 100, 100);
};

export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const calculateEMI = (
  principal: number,
  rateOfInterest: number,
  tenureMonths: number
): number => {
  const monthlyRate = rateOfInterest / 12 / 100;
  const emi =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi);
};

export const groupExpensesByCategory = (expenses: any[]): { [key: string]: number } => {
  return expenses.reduce((acc, expense) => {
    const category = expense.category;
    acc[category] = (acc[category] || 0) + expense.amount;
    return acc;
  }, {});
};

export const groupExpensesByDate = (expenses: any[]): { [key: string]: number } => {
  return expenses.reduce((acc, expense) => {
    const date = expense.date.split('T')[0];
    acc[date] = (acc[date] || 0) + expense.amount;
    return acc;
  }, {});
};

export const getTotalByPeriod = (items: any[], dateField: string, period: 'week' | 'month' | 'year'): number => {
  const now = new Date();
  let startDate = new Date();

  switch (period) {
    case 'week':
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
  }

  return items
    .filter(item => new Date(item[dateField]) >= startDate)
    .reduce((total, item) => total + item.amount, 0);
};
