import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { useAuth } from '../contexts/AuthContext';

const MoreScreen = ({ navigation }: any) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      id: '1',
      title: 'Add Income',
      subtitle: 'Set up income & auto-budgeting',
      icon: 'add-circle-outline',
      onPress: () => navigation.navigate('AddIncome'),
      featured: true,
    },
    {
      id: '2',
      title: 'Add Budget Plan',
      subtitle: 'Create custom budget allocation',
      icon: 'create-outline',
      onPress: () => navigation.navigate('AddBudgetPlan'),
    },
    {
      id: '3',
      title: 'Bank Accounts',
      subtitle: 'Manage your bank accounts',
      icon: 'wallet-outline',
      onPress: () => navigation.navigate('BankAccounts'),
    },
    {
      id: '4',
      title: 'Loans & Debts',
      subtitle: 'Manage EMIs, bank loans & debts',
      icon: 'card-outline',
      onPress: () => navigation.navigate('Loans'),
    },
    {
      id: '5',
      title: 'Reports & Analytics',
      subtitle: 'View detailed financial reports',
      icon: 'bar-chart-outline',
      onPress: () => Alert.alert('Coming Soon', 'Reports feature will be available soon'),
    },
    {
      id: '6',
      title: 'Currency Settings',
      subtitle: 'Manage currency preferences',
      icon: 'cash-outline',
      onPress: () => navigation.navigate('CurrencySettings'),
    },
    {
      id: '7',
      title: 'Categories',
      subtitle: 'Manage expense & income categories',
      icon: 'pricetags-outline',
      onPress: () => navigation.navigate('Categories'),
    },
    {
      id: '8',
      title: 'Settings',
      subtitle: 'App preferences and settings',
      icon: 'settings-outline',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      id: '9',
      title: 'Export Data',
      subtitle: 'Export your data as CSV',
      icon: 'download-outline',
      onPress: () => Alert.alert('Coming Soon', 'Export feature will be available soon'),
    },
    {
      id: '10',
      title: 'Logout',
      subtitle: 'Sign out of your account',
      icon: 'log-out-outline',
      onPress: handleLogout,
      danger: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>More</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* User Profile */}
        <Card style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <Icon name="person" size={40} color="#fff" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.username || 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email || 'user@example.com'}</Text>
              <View style={styles.roleBadge}>
                <Icon name={user?.role === 'admin' ? 'shield-checkmark' : 'person'} size={12} color={COLORS.primary} />
                <Text style={styles.roleText}>{user?.role === 'admin' ? 'Admin' : 'User'}</Text>
              </View>
            </View>
          </View>
          <View style={styles.profileStats}>
            <View style={styles.statItem}>
              <Icon name="wallet-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statLabel}>Currency</Text>
              <Text style={styles.statValue}>{user?.preferredCurrency || 'INR'}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Icon name="calendar-outline" size={20} color={COLORS.primary} />
              <Text style={styles.statLabel}>Member Since</Text>
              <Text style={styles.statValue}>2025</Text>
            </View>
          </View>
        </Card>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>Features</Text>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.menuItem, item.featured && styles.featuredMenuItem]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.iconContainer, item.danger && styles.dangerIconBg, item.featured && styles.featuredIconBg]}>
                  <Icon 
                    name={item.icon} 
                    size={22} 
                    color={item.featured ? '#fff' : item.danger ? COLORS.danger : COLORS.primary} 
                  />
                </View>
                <View style={styles.menuInfo}>
                  <Text style={[styles.menuTitle, item.danger && styles.dangerText, item.featured && styles.featuredText]}>
                    {item.title}
                  </Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>

        {/* About Section */}
        <Card style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>About DSaver</Text>
          <Text style={styles.aboutText}>
            DSaver is a comprehensive personal finance management app designed to help you track expenses,
            manage budgets, monitor EMIs, handle bank loans, and manage personal debts all in one place.
          </Text>
        </Card>

        {/* Support */}
        <View style={styles.supportSection}>
          <Text style={styles.supportText}>Need help?</Text>
          <TouchableOpacity style={styles.supportButton}>
            <Text style={styles.supportButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  profileStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  menuContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dangerIconBg: {
    backgroundColor: COLORS.danger + '15',
  },
  featuredMenuItem: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  featuredIconBg: {
    backgroundColor: COLORS.primary,
  },
  featuredText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  menuSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  dangerText: {
    color: COLORS.danger,
  },
  aboutCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  supportSection: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 20,
  },
  supportText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  supportButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  supportButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default MoreScreen;
