# DSaver - Personal Budgeting App

A comprehensive personal finance management app built with React Native for iOS and Android.

## Features

DSaver includes all the essential features for managing your personal finances:

### 📊 Budget Management
- Create and track budgets by category
- Set weekly, monthly, or yearly budgets
- Visual progress tracking with charts
- Budget vs. actual spending comparison
- Real-time budget alerts

### 💸 Expense Management
- Record daily expenses
- Categorize expenses (Food, Transport, Shopping, etc.)
- Multiple payment methods support
- Recurring expense tracking
- Expense trends and analytics
- Filter by week, month, or all time

### 💳 EMI Management
- Track all your EMIs in one place
- Automatic EMI calculation
- Payment schedule tracking
- Interest rate monitoring
- Remaining months display

### 🏦 Bank Loan Management
- Manage all bank loans
- Track loan balances
- Monitor interest rates
- Payment history
- Loan repayment progress

### 📝 Personal Debt Management
- Track personal debts and borrowings
- Priority-based organization
- Payment tracking
- Due date reminders
- Status management (Pending, Partial, Paid)

### 📈 Dashboard & Analytics
- Comprehensive financial overview
- Income vs. Expense comparison
- Expense distribution charts
- Trend analysis
- Monthly summaries

## Screenshots

### Home Dashboard
- Current balance display
- Quick action buttons
- Expense trends (7-day chart)
- Budget overview
- Recent transactions

### Budget Screen
- Total budget summary
- Category-wise budgets
- Progress indicators
- Spending alerts

### Expenses Screen
- Categorized expense list
- Filter options
- Payment method tracking
- Recurring expense indicators

### Loans Screen
- EMI tracker
- Bank loans overview
- Personal debts management
- Payment schedules

## Installation

### Prerequisites
- Node.js (v20.10.0 or higher recommended)
- npm or yarn
- React Native development environment
- For iOS: Xcode and CocoaPods
- For Android: Android Studio and SDK

### Setup Instructions

1. **Clone or navigate to the project directory**
   ```bash
   cd /Users/mac/Projects/DSaver/DSaver
   ```

2. **Install dependencies** (Already done)
   ```bash
   npm install
   ```

3. **iOS Setup**
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

4. **Run the app**

   For iOS:
   ```bash
   npx react-native run-ios
   ```

   For Android:
   ```bash
   npx react-native run-android
   ```

## Technology Stack

- **Framework**: React Native 0.82.0
- **Navigation**: React Navigation v6
- **Charts**: React Native Chart Kit
- **Storage**: AsyncStorage
- **UI Components**: Custom components with modern design
- **State Management**: React Hooks
- **Icons**: React Native Vector Icons (Ionicons)

## Project Structure

```
DSaver/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Card.tsx
│   │   └── ProgressBar.tsx
│   ├── constants/           # App constants and configurations
│   │   ├── categories.ts
│   │   └── colors.ts
│   ├── navigation/          # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── screens/            # App screens
│   │   ├── HomeScreen.tsx
│   │   ├── BudgetScreen.tsx
│   │   ├── ExpensesScreen.tsx
│   │   ├── LoansScreen.tsx
│   │   ├── MoreScreen.tsx
│   │   ├── AddBudgetScreen.tsx
│   │   ├── AddExpenseScreen.tsx
│   │   ├── AddEMIScreen.tsx
│   │   ├── AddBankLoanScreen.tsx
│   │   ├── AddDebtScreen.tsx
│   │   ├── EMIDetailScreen.tsx
│   │   ├── BankLoanDetailScreen.tsx
│   │   └── DebtDetailScreen.tsx
│   ├── services/           # Business logic and services
│   │   └── storage.ts
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts
│   └── utils/              # Utility functions
│       └── helpers.ts
├── App.tsx                 # Main app component
├── index.js               # App entry point
└── package.json           # Dependencies and scripts
```

## Key Features Implementation

### Data Persistence
- All data is stored locally using AsyncStorage
- No server required
- Data persists across app restarts
- Privacy-focused design

### Budget Tracking
- Automatic budget vs. spending calculation
- Real-time updates when expenses are added
- Visual progress bars
- Over-budget warnings

### EMI Calculator
- Built-in EMI calculation formula
- Accurate interest calculations
- Payment schedule generation
- Remaining balance tracking

### Expense Categorization
- Pre-defined expense categories
- Category-based budget allocation
- Expense distribution analytics
- Custom color coding

### User-Friendly Design
- Modern, clean interface
- Intuitive navigation
- Card-based layouts
- Color-coded information
- Pull-to-refresh functionality
- Quick action buttons

## Usage Guide

### Adding a Budget
1. Navigate to Budget tab
2. Tap "+ Add Budget"
3. Select category
4. Enter amount
5. Choose period (weekly/monthly/yearly)
6. Save

### Recording an Expense
1. Tap "+ Add Expense" on Home or Expenses tab
2. Enter title and amount
3. Select category
4. Choose payment method
5. Add description (optional)
6. Toggle recurring if needed
7. Save

### Adding an EMI
1. Go to Loans tab → EMI section
2. Tap "+ Add"
3. Enter EMI details
4. App automatically calculates monthly EMI
5. Save

### Tracking Bank Loans
1. Loans tab → Bank Loans
2. Tap "+ Add"
3. Enter loan details
4. System tracks repayment progress

### Managing Personal Debts
1. Loans tab → Personal Debts
2. Tap "+ Add"
3. Set priority level
4. Track payments
5. Mark as paid when completed

## Dependencies

Main dependencies include:
- @react-navigation/native
- @react-navigation/bottom-tabs
- @react-navigation/stack
- react-native-chart-kit
- react-native-svg
- @react-native-async-storage/async-storage
- react-native-vector-icons
- react-native-gesture-handler
- react-native-reanimated
- react-native-screens
- react-native-safe-area-context

## Future Enhancements

Potential features for future versions:
- Cloud backup and sync
- Export data to CSV/PDF
- Biometric authentication
- Custom categories
- Savings goals tracker
- Bill reminders
- Multi-currency support
- Dark mode
- Widgets
- Reports and insights

## Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx react-native start --reset-cache
   ```

2. **iOS build fails**
   ```bash
   cd ios
   pod deintegrate
   pod install
   cd ..
   ```

3. **Android build fails**
   ```bash
   cd android
   ./gradlew clean
   cd ..
   ```

## Support

For issues, questions, or suggestions:
- Check the troubleshooting section
- Review React Native documentation
- Check package-specific documentation

## License

This project is a personal budgeting application for demonstration purposes.

## Version

Current Version: 1.0.0

---

**Built with ❤️ using React Native**
