import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useCurrency } from '../contexts/CurrencyContext';
import { AmountDisplay } from '../components/AmountDisplay';
import { CustomLoader } from '../components/CustomLoader';
import { bankAccountAPI } from '../services/api';
import { COLORS } from '../constants/colors';

interface TransactionItem {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  amount_alt?: number | null;
  description?: string | null;
  date: string;
  category?: string | null;
}

interface BankAccountDetailRouteParams {
  accountId: number;
}

const BankAccountDetailScreen = ({ route, navigation }: any) => {
  const { accountId } = route.params;
  const { displayCurrency } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [account, setAccount] = useState<any | null>(null);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);

  const loadData = async () => {
    try {
      const numericId = Number(accountId);
      const [accountData, txData] = await Promise.all([
        bankAccountAPI.getById(numericId),
        bankAccountAPI.getTransactions(numericId),
      ]);
      setAccount(accountData);
      setTransactions(txData || []);
    } catch (error) {
      console.error('Load bank account detail error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [accountId]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const renderTransaction = ({ item }: { item: TransactionItem }) => {
    const isIncome = item.type === 'income';
    const sign = isIncome ? '+' : '-';
    const baseColor = isIncome ? COLORS.success : COLORS.danger;

    return (
      <View style={styles.txRow}>
        <View style={styles.txInfo}>
          <Text style={styles.txCategory}>{item.category || (isIncome ? 'Income' : 'Expense')}</Text>
          {item.description ? (
            <Text style={styles.txDescription}>{item.description}</Text>
          ) : null}
          <Text style={styles.txDate}>{new Date(item.date).toLocaleDateString()}</Text>
        </View>
        <AmountDisplay
          amountBase={item.amount * (isIncome ? 1 : -1)}
          amountAlt={item.amount_alt ? item.amount_alt * (isIncome ? 1 : -1) : undefined}
          baseStyle={styles.txAmount}
          color={baseColor}
        />
      </View>
    );
  };

  if (loading || !account) {
    return <CustomLoader />;
  }

  const total = displayCurrency === 'INR' ? account.balance : (account.balance_alt || 0);
  const allocated = displayCurrency === 'INR' ? account.allocatedBalance : (account.allocatedBalance_alt || 0);
  const unallocated = displayCurrency === 'INR' ? account.unallocatedBalance : (account.unallocatedBalance_alt || 0);

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.accountName}>{account.accountName}</Text>
        <Text style={styles.bankName}>{account.bankName}</Text>
        <View style={styles.balanceRow}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <AmountDisplay
            amountBase={total}
            amountAlt={displayCurrency === 'INR' ? account.balance_alt : account.balance}
            baseStyle={styles.balanceValue}
          />
        </View>
        <View style={styles.subRow}>
          <View>
            <Text style={styles.subLabel}>Allocated</Text>
            <AmountDisplay
              amountBase={allocated}
              amountAlt={displayCurrency === 'INR' ? account.allocatedBalance_alt : account.allocatedBalance}
              baseStyle={styles.subValue}
              showAlternative={false}
            />
          </View>
          <View>
            <Text style={styles.subLabel}>Unallocated</Text>
            <AmountDisplay
              amountBase={unallocated}
              amountAlt={displayCurrency === 'INR' ? account.unallocatedBalance_alt : account.unallocatedBalance}
              baseStyle={styles.subValueHighlight}
              showAlternative={false}
            />
          </View>
        </View>
      </View>

      <View style={styles.txHeaderRow}>
        <Text style={styles.txHeaderTitle}>Account Statement</Text>
        <Text style={styles.txHeaderSubtitle}>{transactions.length} transactions</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        contentContainerStyle={transactions.length === 0 ? styles.emptyTxContent : undefined}
        ListEmptyComponent={
          <View style={styles.emptyTxContainer}>
            <Text style={styles.emptyTxText}>No transactions for this account yet.</Text>
          </View>
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  accountName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  bankName: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  balanceLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  balanceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  subRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  subLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  subValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  subValueHighlight: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.warning,
  },
  txHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  txHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  txHeaderSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  txInfo: {
    flex: 1,
    marginRight: 12,
  },
  txCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  txDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  txDate: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 4,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyTxContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTxContainer: {
    alignItems: 'center',
  },
  emptyTxText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});

export default BankAccountDetailScreen;
