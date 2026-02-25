import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View, Image, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { ICONS } from '../constants/icons';
import { useAuth } from '../contexts/AuthContext';

// Auth Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Screens
import HomeScreen from '../screens/HomeScreen';
import BudgetScreen from '../screens/BudgetScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import LoansScreen from '../screens/LoansScreen';
import MoreScreen from '../screens/MoreScreen';
import GroupsScreen from '../screens/GroupsScreen';

// Detail Screens
import AddBudgetScreen from '../screens/AddBudgetScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import AddIncomeScreen from '../screens/AddIncomeScreen';
import AddBudgetPlanScreen from '../screens/AddBudgetPlanScreen';
import AllocateBudgetScreen from '../screens/AllocateBudgetScreen';
import AddEMIScreen from '../screens/AddEMIScreen';
import AddBankLoanScreen from '../screens/AddBankLoanScreen';
import AddDebtScreen from '../screens/AddDebtScreen';
import EMIDetailScreen from '../screens/EMIDetailScreen';
import BankLoanDetailScreen from '../screens/BankLoanDetailScreen';
import DebtDetailScreen from '../screens/DebtDetailScreen';
import CurrencySettingsScreen from '../screens/CurrencySettingsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import CategoriesScreen from '../screens/CategoriesScreen';

// Group Screens
import CreateGroupScreen from '../screens/CreateGroupScreen';
import GroupInvitationsScreen from '../screens/GroupInvitationsScreen';
import GroupDetailScreen from '../screens/GroupDetailScreen';
import AddGroupExpenseScreen from '../screens/AddGroupExpenseScreen';
import GroupReportScreen from '../screens/GroupReportScreen';
import MemberBalancesScreen from '../screens/MemberBalancesScreen';
import CategoryBreakdownScreen from '../screens/CategoryBreakdownScreen';
import MemberContributionsScreen from '../screens/MemberContributionsScreen';
import MonthlyTrendScreen from '../screens/MonthlyTrendScreen';

// Bank Account Screens
import BankAccountsScreen from '../screens/BankAccountsScreen';
import AddBankAccountScreen from '../screens/AddBankAccountScreen';
import BankAccountDetailScreen from '../screens/BankAccountDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = '';

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Budget':
              iconName = focused ? 'wallet' : 'wallet-outline';
              break;
            case 'Expenses':
              iconName = focused ? 'receipt' : 'receipt-outline';
              break;
            case 'Groups':
              iconName = focused ? 'people' : 'people-outline';
              break;
            case 'Loans':
              iconName = focused ? 'card' : 'card-outline';
              break;
            case 'More':
              iconName = focused ? 'menu' : 'menu-outline';
              break;
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Budget" component={BudgetScreen} />
      <Tab.Screen name="Expenses" component={ExpensesScreen} />
      <Tab.Screen name="Groups" component={GroupsScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Image 
          source={require('../assets/images/logo.png')} 
          style={styles.loadingLogo}
          resizeMode="contain"
        />
        <Text style={styles.loadingText}>DSaver</Text>
        <ActivityIndicator size="large" color={COLORS.primary} style={styles.loadingSpinner} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: COLORS.primary,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="MainTabs" 
            component={MainTabs} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="AddBudget" 
            component={AddBudgetScreen}
            options={{ title: 'Add Budget' }}
          />
          <Stack.Screen 
            name="AddIncome" 
            component={AddIncomeScreen}
            options={{ title: 'Add Income' }}
          />
          <Stack.Screen 
            name="AddBudgetPlan" 
            component={AddBudgetPlanScreen}
            options={{ title: 'Create Budget Plan' }}
          />
          <Stack.Screen 
            name="AllocateBudget" 
            component={AllocateBudgetScreen}
            options={{ title: 'Allocate Budget' }}
          />
          <Stack.Screen 
            name="AddExpense" 
            component={AddExpenseScreen}
            options={{ title: 'Add Expense' }}
          />
          <Stack.Screen 
            name="AddEMI" 
            component={AddEMIScreen}
            options={{ title: 'Add EMI' }}
          />
          <Stack.Screen 
            name="AddBankLoan" 
            component={AddBankLoanScreen}
            options={{ title: 'Add Bank Loan' }}
          />
          <Stack.Screen 
            name="AddDebt" 
            component={AddDebtScreen}
            options={{ title: 'Add Personal Debt' }}
          />
          <Stack.Screen 
            name="EMIDetail" 
            component={EMIDetailScreen}
            options={{ title: 'EMI Details' }}
          />
          <Stack.Screen 
            name="BankLoanDetail" 
            component={BankLoanDetailScreen}
            options={{ title: 'Loan Details' }}
          />
          <Stack.Screen 
            name="DebtDetail" 
            component={DebtDetailScreen}
            options={{ title: 'Debt Details' }}
          />
          <Stack.Screen 
            name="CurrencySettings" 
            component={CurrencySettingsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Categories" 
            component={CategoriesScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Loans" 
            component={LoansScreen}
            options={{ title: 'Loans & Debts' }}
          />
          <Stack.Screen 
            name="CreateGroup" 
            component={CreateGroupScreen}
            options={{ title: 'Create Group' }}
          />
          <Stack.Screen 
            name="GroupInvitations" 
            component={GroupInvitationsScreen}
            options={{ title: 'Pending Invitations' }}
          />
          <Stack.Screen 
            name="GroupDetail" 
            component={GroupDetailScreen}
            options={{ title: 'Group Details' }}
          />
          <Stack.Screen 
            name="AddGroupExpense" 
            component={AddGroupExpenseScreen}
            options={{ title: 'Add Group Expense' }}
          />
          <Stack.Screen 
            name="GroupReport" 
            component={GroupReportScreen}
            options={{ title: 'Group Report' }}
          />
          <Stack.Screen 
            name="MemberBalances" 
            component={MemberBalancesScreen}
            options={{ title: 'Member Balances' }}
          />
          <Stack.Screen 
            name="CategoryBreakdown" 
            component={CategoryBreakdownScreen}
            options={{ title: 'Category Breakdown' }}
          />
          <Stack.Screen 
            name="MemberContributions" 
            component={MemberContributionsScreen}
            options={{ title: 'Member Contributions' }}
          />
          <Stack.Screen 
            name="MonthlyTrend" 
            component={MonthlyTrendScreen}
            options={{ title: 'Monthly Trend' }}
          />
          <Stack.Screen 
            name="BankAccounts" 
            component={BankAccountsScreen}
            options={({ navigation }) => ({
              title: 'Bank Accounts',
              headerRight: () => (
                <TouchableOpacity
                  onPress={() => navigation.navigate('AddBankAccount')}
                  style={{ marginRight: 16 }}
                >
                  <Icon name="add" size={24} color="#fff" />
                </TouchableOpacity>
              ),
            })}
          />
          <Stack.Screen 
            name="AddBankAccount" 
            component={AddBankAccountScreen}
            options={{ title: 'Add Bank Account' }}
          />
          <Stack.Screen 
            name="BankAccountDetail" 
            component={BankAccountDetailScreen}
            options={{ title: 'Account Details' }}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingLogo: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 30,
  },
  loadingSpinner: {
    marginTop: 10,
  },
});

export default AppNavigator;
