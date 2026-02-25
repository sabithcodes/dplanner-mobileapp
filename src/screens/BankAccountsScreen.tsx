import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { bankAccountAPI } from '../services/api';
import { BankAccount } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { AmountDisplay } from '../components/AmountDisplay';
import { CustomLoader } from '../components/CustomLoader';

const BankAccountsScreen = ({ navigation }: any) => {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { displayCurrency } = useCurrency();

  // Calculate totals
  const totals = accounts.reduce(
    (acc, account) => {
      const balance = displayCurrency === 'INR' ? account.balance : (account.balance_alt || 0);
      const allocated = displayCurrency === 'INR' ? account.allocatedBalance : (account.allocatedBalance_alt || 0);
      const unallocated = displayCurrency === 'INR' ? account.unallocatedBalance : (account.unallocatedBalance_alt || 0);
      
      return {
        totalBalance: acc.totalBalance + balance,
        totalAllocated: acc.totalAllocated + allocated,
        totalUnallocated: acc.totalUnallocated + unallocated,
      };
    },
    { totalBalance: 0, totalAllocated: 0, totalUnallocated: 0 }
  );

  const loadAccounts = async () => {
    try {
      const data = await bankAccountAPI.getAll();
      setAccounts(data);
    } catch (error: any) {
      console.error('Load accounts error:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to load bank accounts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadAccounts();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadAccounts();
  };

  const handleDeleteAccount = (account: BankAccount) => {
    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete ${account.accountName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await bankAccountAPI.delete(Number(account.id));
              Alert.alert('Success', 'Account deleted successfully');
              loadAccounts();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.error || 'Failed to delete account');
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (account: BankAccount) => {
    try {
      await bankAccountAPI.setDefault(Number(account.id));
      Alert.alert('Success', `${account.accountName} set as default account`);
      loadAccounts();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to set default account');
    }
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'savings':
        return 'wallet-outline';
      case 'current':
        return 'card-outline';
      case 'wallet':
        return 'cash-outline';
      case 'cash':
        return 'cash';
      default:
        return 'wallet-outline';
    }
  };

  const renderAccountCard = ({ item }: { item: BankAccount }) => {
    const displayBalance = displayCurrency === 'INR' ? item.balance : (item.balance_alt || 0);
    const displayAllocated = displayCurrency === 'INR' ? item.allocatedBalance : (item.allocatedBalance_alt || 0);
    const displayUnallocated = displayCurrency === 'INR' ? item.unallocatedBalance : (item.unallocatedBalance_alt || 0);

    return (
      <TouchableOpacity
        style={[styles.accountCard, item.isDefault && styles.defaultCard]}
        onPress={() => navigation.navigate('BankAccountDetail', { accountId: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Icon name={getAccountIcon(item.accountType)} size={28} color="#4CAF50" style={styles.accountIcon} />
            <View style={styles.headerInfo}>
              <View style={styles.titleRow}>
                <Text style={styles.accountName} numberOfLines={1}>{item.accountName}</Text>
                {item.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Icon name="star" size={10} color="#FFF" />
                  </View>
                )}
              </View>
              <Text style={styles.bankName} numberOfLines={1}>{item.bankName}</Text>
            </View>
          </View>
          <View style={styles.balanceContainer}>
            <AmountDisplay
              amountBase={displayBalance}
              amountAlt={displayCurrency === 'INR' ? item.balance_alt : item.balance}
              baseStyle={styles.balanceAmount}
            />
          </View>
        </View>

        <View style={styles.subBalanceRow}>
          <View style={styles.subBalanceItem}>
            <Text style={styles.subLabel}>Allocated</Text>
            <AmountDisplay
              amountBase={displayAllocated}
              amountAlt={displayCurrency === 'INR' ? item.allocatedBalance_alt : item.allocatedBalance}
              baseStyle={styles.subAmount}
              showAlternative={false}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.subBalanceItem}>
            <Text style={styles.subLabel}>Unallocated</Text>
            <AmountDisplay
              amountBase={displayUnallocated}
              amountAlt={displayCurrency === 'INR' ? item.unallocatedBalance_alt : item.unallocatedBalance}
              baseStyle={styles.subAmountHighlight}
              showAlternative={false}
            />
          </View>
        </View>

        <View style={styles.actionRow}>
          {!item.isDefault && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => handleSetDefault(item)}
            >
              <Icon name="star-outline" size={20} color="#4CAF50" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => handleDeleteAccount(item)}
          >
            <Icon name="trash-outline" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <CustomLoader />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={accounts}
        renderItem={renderAccountCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="wallet-outline" size={64} color="#BDBDBD" />
            <Text style={styles.emptyText}>No bank accounts yet</Text>
            <Text style={styles.emptySubtext}>Add your first account to get started</Text>
          </View>
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      {accounts.length > 0 && (
        <View style={styles.totalFooter}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Balance</Text>
            <AmountDisplay
              amountBase={totals.totalBalance}
              baseStyle={styles.totalAmount}
              showAlternative={false}
            />
          </View>
          <View style={styles.footerDivider} />
          <View style={styles.footerSubRow}>
            <View style={styles.footerSubItem}>
              <Text style={styles.footerSubLabel}>Allocated</Text>
              <AmountDisplay
                amountBase={totals.totalAllocated}
                baseStyle={styles.footerSubAmount}
                showAlternative={false}
              />
            </View>
            <View style={styles.footerVerticalDivider} />
            <View style={styles.footerSubItem}>
              <Text style={styles.footerSubLabel}>Unallocated</Text>
              <AmountDisplay
                amountBase={totals.totalUnallocated}
                baseStyle={styles.footerSubAmountHighlight}
                showAlternative={false}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    padding: 12,
    paddingBottom: 20,
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  defaultCard: {
    borderWidth: 1.5,
    borderColor: '#4CAF50',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  accountIcon: {
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  accountName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#212121',
    flex: 1,
  },
  defaultBadge: {
    backgroundColor: '#4CAF50',
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  bankName: {
    fontSize: 12,
    color: '#757575',
  },
  balanceContainer: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50',
  },
  subBalanceRow: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  subBalanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 10,
  },
  subLabel: {
    fontSize: 11,
    color: '#9E9E9E',
    marginBottom: 4,
  },
  subAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  subAmountHighlight: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#757575',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 8,
  },
  totalFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4CAF50',
  },
  footerDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 8,
  },
  footerSubRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  footerSubItem: {
    flex: 1,
    alignItems: 'center',
  },
  footerVerticalDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 12,
  },
  footerSubLabel: {
    fontSize: 12,
    color: '#9E9E9E',
    marginBottom: 4,
  },
  footerSubAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  footerSubAmountHighlight: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
});

export default BankAccountsScreen;
