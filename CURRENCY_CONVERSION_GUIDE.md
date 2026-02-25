# Currency Conversion Feature Implementation

## Overview
The DSaver app now supports bidirectional currency conversion between INR (Indian Rupee) and AED (UAE Dirham) across all screens.

## Features Implemented

### 1. **Currency Context** (`src/contexts/CurrencyContext.tsx`)
- Global currency state management
- Stores user's preferred display currency
- Conversion rate management (with AsyncStorage persistence)
- Helper functions for currency conversion and formatting

**Key Functions:**
- `convertAmount(amount, from, to)` - Convert between currencies
- `formatAmount(amount, currency, showBoth)` - Format with optional dual display
- `setDisplayCurrency(currency)` - Change preferred currency
- `setConversionRate(rate)` - Update conversion rate

### 2. **Currency Selector Component** (`src/components/CurrencySelector.tsx`)
- Visual currency switcher (INR/AED)
- Conversion rate editor for manual rate updates
- Modal-based interface
- Shows current rate: 1 AED = X INR

**Usage:**
```tsx
<CurrencySelector showRateEditor={true} />
```

### 3. **Enhanced Helper Functions** (`src/utils/helpers.ts`)
- `formatCurrencyWithBoth()` - Show amount in both currencies
- `convertCurrency()` - Perform conversion calculations
- Android-safe formatting (no Intl API dependency)

### 4. **Updated Screens**

#### HomeScreen
- Currency selector in header
- Balance card shows amounts in selected currency
- Dual currency display option: "₹10,000 (د.إ444)"
- All budget and expense totals support conversion

## How It Works

### Currency Selection
1. User taps currency selector (shows current: ₹ INR or Dh AED)
2. Modal opens with INR and AED options
3. User selects preferred display currency
4. All amounts automatically convert to selected currency

### Conversion Rate
- Default: 1 AED = 22.50 INR
- User can manually update rate via Currency Selector
- Rate is persisted in AsyncStorage
- Backend also supports live API rates (optional)

### Display Modes

**Single Currency:**
```
₹10,000
```

**Dual Currency (showBoth=true):**
```
₹10,000 (Dh444)
```

## Integration Guide

### Adding to a Screen

1. **Import the hook:**
```tsx
import { useCurrency } from '../contexts/CurrencyContext';
```

2. **Use in component:**
```tsx
const { formatAmount, displayCurrency, convertAmount } = useCurrency();
```

3. **Format amounts:**
```tsx
{/* Single currency */}
<Text>{formatAmount(10000, 'INR')}</Text>

{/* With conversion (shows both) */}
<Text>{formatAmount(10000, 'INR', true)}</Text>

{/* Manual conversion */}
const aedAmount = convertAmount(10000, 'INR', 'AED');
```

### Adding Currency Selector to Header

```tsx
import CurrencySelector from '../components/CurrencySelector';

// In render:
<View style={styles.header}>
  <Text>My Screen</Text>
  <CurrencySelector showRateEditor={true} />
</View>
```

## Backend Support

### Currency Service (`DsaverAPI/src/utils/currencyService.js`)
- Fetches live rates from external API
- Stores rates in database
- Fallback to environment variable
- Supports multiple currency pairs

**API Endpoints:**
- All amount fields returned from API should support `currency` field
- Backend automatically adds conversion fields:
  - `totalAmountInINR`
  - `totalAmountInAED`
  - `rate`

### Database Schema
```sql
CREATE TABLE currency_rates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  from_currency VARCHAR(3),
  to_currency VARCHAR(3),
  rate DECIMAL(10, 4),
  updated_by INT,
  updated_at TIMESTAMP
);
```

## Screens to Update

### ✅ Completed
- [x] HomeScreen - Currency selector + dual display + automatic conversion

### 📝 To Do
- [ ] BudgetScreen - Show budgets in selected currency
- [ ] ExpensesScreen - Show expenses in selected currency
- [ ] LoansScreen - EMI, Bank Loans, Debts with conversion
- [ ] AddExpenseScreen - Currency selector for expense entry
- [ ] AddBudgetScreen - Currency selector for budget entry
- [ ] AddEMIScreen - Currency selector for EMI entry
- [ ] AddBankLoanScreen - Currency selector for loan entry
- [ ] AddDebtScreen - Currency selector for debt entry

## Configuration

### Environment Variables (Backend)
```env
DEFAULT_AED_TO_INR=22.5
CURRENCY_API_URL=https://api.exchangerate-api.com/v4/latest/AED
```

### AsyncStorage Keys (Frontend)
- `@dsaver_display_currency` - User's preferred currency (INR/AED)
- `@dsaver_conversion_rate` - Current conversion rate

## Testing

1. **Change Currency:**
   - Tap currency selector
   - Switch between INR and AED
   - Verify all amounts update

2. **Update Rate:**
   - Open currency selector with rate editor
   - Change rate (e.g., 23.00)
   - Click Update
   - Verify amounts recalculate

3. **Dual Display:**
   - Check balance card shows: ₹10,000 (د.إ444)
   - Verify calculations are correct
   - Test with negative balances

## Known Issues

- Charts currently don't support currency labels (use base currency)
- Need to update remaining screens with currency selector
- Backend loan endpoints need full currency conversion support

## Next Steps

1. Update all remaining screens with currency support
2. Add currency field to all forms (Add Expense, Budget, etc.)
3. Test with real currency API
4. Add currency conversion history tracking
5. Support more currencies (USD, EUR, etc.)

---

**Last Updated:** 2025-10-19
**Version:** 1.0.0
