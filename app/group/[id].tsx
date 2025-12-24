/**
 * Group Detail Screen
 * View group expenses, balances, and members
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useExpenseStore, Expense, Balance } from '../../src/stores/expenseStore';
import { useAuthStore } from '../../src/stores/authStore';
import { useSubscriptionStore } from '../../src/stores/subscriptionStore';

export default function GroupDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { isPremium } = useSubscriptionStore();
  const {
    getGroupById,
    getExpensesByGroup,
    getGroupBalances,
    getGroupTotal,
    fetchExpenses,
    deleteExpense,
    deleteGroup,
  } = useExpenseStore();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'expenses' | 'balances'>('expenses');

  const group = id ? getGroupById(id) : null;
  const expenses = id ? getExpensesByGroup(id) : [];
  const balances = id && user ? getGroupBalances(id, user.id) : [];
  const total = id ? getGroupTotal(id) : 0;

  useEffect(() => {
    if (id) {
      fetchExpenses(id);
    }
  }, [id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (id) {
      await fetchExpenses(id);
    }
    setRefreshing(false);
  }, [id, fetchExpenses]);

  const handleAddExpense = () => {
    router.push(`/expense/add?groupId=${id}`);
  };

  const handleDeleteExpense = (expense: Expense) => {
    Alert.alert(
      'Delete Expense',
      `Are you sure you want to delete "${expense.description}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteExpense(expense.id);
            if (!success) {
              Alert.alert('Error', 'Failed to delete expense.');
            }
          },
        },
      ]
    );
  };

  const handleDeleteGroup = () => {
    Alert.alert(
      'Delete Group',
      `Are you sure you want to delete "${group?.name}"? This will delete all expenses in this group.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (id) {
              const success = await deleteGroup(id);
              if (success) {
                router.back();
              } else {
                Alert.alert('Error', 'Failed to delete group.');
              }
            }
          },
        },
      ]
    );
  };

  const handleSettleUp = (balance: Balance) => {
    if (!isPremium) {
      Alert.alert(
        'Premium Feature',
        'Settlement links are available for premium subscribers.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => router.push('/subscription') },
        ]
      );
      return;
    }

    // In a real app, this would open payment options
    Alert.alert(
      'Settle Up',
      `Choose how to pay ${balance.memberName} $${Math.abs(balance.amount).toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Venmo', onPress: () => Alert.alert('Opening Venmo...') },
        { text: 'PayPal', onPress: () => Alert.alert('Opening PayPal...') },
        { text: 'Cash', onPress: () => Alert.alert('Mark as paid with cash') },
      ]
    );
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (!group) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorText}>Group not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderExpenseItem = ({ item }: { item: Expense }) => (
    <TouchableOpacity
      style={styles.expenseCard}
      onLongPress={() => handleDeleteExpense(item)}
    >
      <View style={styles.expenseLeft}>
        <View style={styles.expenseIcon}>
          <Ionicons name="receipt-outline" size={20} color="#6B7280" />
        </View>
        <View style={styles.expenseInfo}>
          <Text style={styles.expenseDescription}>{item.description}</Text>
          <Text style={styles.expenseSubtext}>
            Paid by {item.paidByName} · {formatDate(item.date)}
          </Text>
        </View>
      </View>
      <Text style={styles.expenseAmount}>${item.amount.toFixed(2)}</Text>
    </TouchableOpacity>
  );

  const renderBalanceItem = ({ item }: { item: Balance }) => {
    const isOwed = item.amount > 0;
    const isOwing = item.amount < 0;

    return (
      <View style={styles.balanceCard}>
        <View style={styles.balanceInfo}>
          <View style={styles.balanceAvatar}>
            <Text style={styles.balanceInitial}>
              {item.memberName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.balanceName}>{item.memberName}</Text>
            {isOwed && (
              <Text style={styles.balanceOwed}>owes you</Text>
            )}
            {isOwing && (
              <Text style={styles.balanceOwing}>you owe</Text>
            )}
            {!isOwed && !isOwing && (
              <Text style={styles.balanceSettled}>settled up</Text>
            )}
          </View>
        </View>
        <View style={styles.balanceRight}>
          <Text
            style={[
              styles.balanceAmount,
              isOwed && styles.positiveAmount,
              isOwing && styles.negativeAmount,
            ]}
          >
            ${Math.abs(item.amount).toFixed(2)}
          </Text>
          {isOwing && (
            <TouchableOpacity
              style={styles.settleButton}
              onPress={() => handleSettleUp(item)}
            >
              <Text style={styles.settleButtonText}>Settle</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.groupIcon}>
            <Ionicons name="people" size={32} color="#3B82F6" />
          </View>
          <Text style={styles.groupName}>{group.name}</Text>
          {group.description && (
            <Text style={styles.groupDescription}>{group.description}</Text>
          )}
          <Text style={styles.memberCount}>
            {group.members.length} members
          </Text>
        </View>

        {/* Total */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Expenses</Text>
          <Text style={styles.totalAmount}>${total.toFixed(2)}</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'expenses' && styles.tabActive]}
            onPress={() => setActiveTab('expenses')}
          >
            <Ionicons
              name="receipt-outline"
              size={20}
              color={activeTab === 'expenses' ? '#3B82F6' : '#6B7280'}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === 'expenses' && styles.tabTextActive,
              ]}
            >
              Expenses ({expenses.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'balances' && styles.tabActive]}
            onPress={() => setActiveTab('balances')}
          >
            <Ionicons
              name="wallet-outline"
              size={20}
              color={activeTab === 'balances' ? '#3B82F6' : '#6B7280'}
            />
            <Text
              style={[
                styles.tabText,
                activeTab === 'balances' && styles.tabTextActive,
              ]}
            >
              Balances
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === 'expenses' && (
          <View style={styles.listSection}>
            {expenses.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={48} color="#D1D5DB" />
                <Text style={styles.emptyStateText}>No expenses yet</Text>
                <TouchableOpacity
                  style={styles.addFirstButton}
                  onPress={handleAddExpense}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.addFirstButtonText}>Add First Expense</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={expenses}
                renderItem={renderExpenseItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        {activeTab === 'balances' && (
          <View style={styles.listSection}>
            {balances.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={48} color="#10B981" />
                <Text style={styles.emptyStateText}>All settled up!</Text>
              </View>
            ) : (
              <FlatList
                data={balances}
                renderItem={renderBalanceItem}
                keyExtractor={(item) => item.memberId}
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDeleteGroup}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
            <Text style={styles.deleteButtonText}>Delete Group</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleAddExpense}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#374151',
    marginTop: 12,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  groupIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  groupName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  groupDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  memberCount: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  totalCard: {
    backgroundColor: '#3B82F6',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: '#DBEAFE',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  tabActive: {
    backgroundColor: '#EFF6FF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#3B82F6',
  },
  listSection: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 24,
  },
  addFirstButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  addFirstButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  expenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  expenseIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 2,
  },
  expenseSubtext: {
    fontSize: 13,
    color: '#6B7280',
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  balanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  balanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  balanceInitial: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
  },
  balanceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  balanceOwed: {
    fontSize: 13,
    color: '#10B981',
  },
  balanceOwing: {
    fontSize: 13,
    color: '#EF4444',
  },
  balanceSettled: {
    fontSize: 13,
    color: '#6B7280',
  },
  balanceRight: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  positiveAmount: {
    color: '#10B981',
  },
  negativeAmount: {
    color: '#EF4444',
  },
  settleButton: {
    marginTop: 8,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  settleButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionsSection: {
    padding: 16,
    paddingTop: 0,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  spacer: {
    height: 80,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
