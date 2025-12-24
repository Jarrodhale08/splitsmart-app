/**
 * Add Expense Screen
 * Create a new expense in a group
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useExpenseStore, GroupMember, ExpenseShare } from '../../src/stores/expenseStore';
import { useAuthStore } from '../../src/stores/authStore';

const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food & Drinks', icon: 'restaurant-outline' },
  { id: 'transport', label: 'Transport', icon: 'car-outline' },
  { id: 'entertainment', label: 'Entertainment', icon: 'game-controller-outline' },
  { id: 'shopping', label: 'Shopping', icon: 'bag-outline' },
  { id: 'utilities', label: 'Utilities', icon: 'flash-outline' },
  { id: 'rent', label: 'Rent', icon: 'home-outline' },
  { id: 'travel', label: 'Travel', icon: 'airplane-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

type SplitType = 'equal' | 'custom' | 'percentage';

export default function AddExpenseScreen() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { user } = useAuthStore();
  const { groups, addExpense, getGroupById } = useExpenseStore();

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [notes, setNotes] = useState('');
  const [paidById, setPaidById] = useState(user?.id || '');
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [customAmounts, setCustomAmounts] = useState<{ [key: string]: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  const group = groupId ? getGroupById(groupId) : null;

  useEffect(() => {
    if (group) {
      // Default: include all members in split
      setSelectedMembers(group.members.map((m) => m.id));
      // Default payer to current user if they're in the group
      const currentUserMember = group.members.find((m) => m.id === user?.id);
      if (currentUserMember) {
        setPaidById(currentUserMember.id);
      } else if (group.members.length > 0) {
        setPaidById(group.members[0].id);
      }
    }
  }, [group, user]);

  const calculateShares = (): ExpenseShare[] => {
    const parsedAmount = parseFloat(amount) || 0;
    const shares: ExpenseShare[] = [];

    if (splitType === 'equal') {
      const shareAmount = parsedAmount / selectedMembers.length;
      selectedMembers.forEach((memberId) => {
        shares.push({
          memberId,
          amount: Math.round(shareAmount * 100) / 100,
          isPaid: memberId === paidById,
        });
      });
    } else if (splitType === 'custom') {
      selectedMembers.forEach((memberId) => {
        const customAmount = parseFloat(customAmounts[memberId] || '0');
        shares.push({
          memberId,
          amount: customAmount,
          isPaid: memberId === paidById,
        });
      });
    }

    return shares;
  };

  const validateForm = (): boolean => {
    if (!description.trim()) {
      Alert.alert('Missing Description', 'Please enter a description for this expense.');
      return false;
    }
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid expense amount.');
      return false;
    }
    if (selectedMembers.length === 0) {
      Alert.alert('No Members Selected', 'Please select at least one member to split with.');
      return false;
    }
    if (!groupId || !group) {
      Alert.alert('No Group', 'Please select a group for this expense.');
      return false;
    }

    if (splitType === 'custom') {
      const totalCustom = selectedMembers.reduce((sum, id) => {
        return sum + (parseFloat(customAmounts[id] || '0') || 0);
      }, 0);
      const parsedAmount = parseFloat(amount) || 0;
      if (Math.abs(totalCustom - parsedAmount) > 0.01) {
        Alert.alert(
          'Amounts Don\'t Match',
          `Custom amounts total $${totalCustom.toFixed(2)} but expense is $${parsedAmount.toFixed(2)}.`
        );
        return false;
      }
    }

    return true;
  };

  const handleSave = useCallback(async () => {
    if (!validateForm()) return;
    if (!groupId || !group) return;

    setIsSaving(true);
    try {
      const payer = group.members.find((m) => m.id === paidById);
      const shares = calculateShares();

      const expense = await addExpense({
        groupId,
        description: description.trim(),
        amount: parseFloat(amount),
        date: new Date().toISOString(),
        paidById,
        paidByName: payer?.name || 'Unknown',
        shares,
        category,
        notes: notes.trim() || undefined,
      });

      if (expense) {
        Alert.alert('Success', 'Expense added successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Error', 'Failed to add expense. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [description, amount, category, notes, paidById, selectedMembers, customAmounts, groupId, group, splitType]);

  const toggleMember = (memberId: string) => {
    setSelectedMembers((prev) => {
      if (prev.includes(memberId)) {
        return prev.filter((id) => id !== memberId);
      }
      return [...prev, memberId];
    });
  };

  const parsedAmount = parseFloat(amount) || 0;
  const equalShare = selectedMembers.length > 0
    ? (parsedAmount / selectedMembers.length).toFixed(2)
    : '0.00';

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

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
          {/* Amount Input */}
          <View style={styles.amountSection}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor="#9CA3AF"
              keyboardType="decimal-pad"
              autoFocus
            />
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="What's this expense for?"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categoryRow}>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryChip,
                      category === cat.id && styles.categoryChipActive,
                    ]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={16}
                      color={category === cat.id ? '#FFFFFF' : '#6B7280'}
                    />
                    <Text
                      style={[
                        styles.categoryChipText,
                        category === cat.id && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Paid By */}
          <View style={styles.section}>
            <Text style={styles.label}>Paid by</Text>
            <View style={styles.memberGrid}>
              {group.members.map((member) => (
                <TouchableOpacity
                  key={member.id}
                  style={[
                    styles.memberChip,
                    paidById === member.id && styles.memberChipActive,
                  ]}
                  onPress={() => setPaidById(member.id)}
                >
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberInitial}>
                      {member.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.memberName,
                      paidById === member.id && styles.memberNameActive,
                    ]}
                    numberOfLines={1}
                  >
                    {member.name}
                  </Text>
                  {paidById === member.id && (
                    <Ionicons name="checkmark-circle" size={16} color="#3B82F6" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Split Type */}
          <View style={styles.section}>
            <Text style={styles.label}>Split</Text>
            <View style={styles.splitTypeRow}>
              <TouchableOpacity
                style={[
                  styles.splitTypeButton,
                  splitType === 'equal' && styles.splitTypeButtonActive,
                ]}
                onPress={() => setSplitType('equal')}
              >
                <Ionicons
                  name="people"
                  size={20}
                  color={splitType === 'equal' ? '#FFFFFF' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.splitTypeText,
                    splitType === 'equal' && styles.splitTypeTextActive,
                  ]}
                >
                  Equal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.splitTypeButton,
                  splitType === 'custom' && styles.splitTypeButtonActive,
                ]}
                onPress={() => setSplitType('custom')}
              >
                <Ionicons
                  name="create"
                  size={20}
                  color={splitType === 'custom' ? '#FFFFFF' : '#6B7280'}
                />
                <Text
                  style={[
                    styles.splitTypeText,
                    splitType === 'custom' && styles.splitTypeTextActive,
                  ]}
                >
                  Custom
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Split With */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Split with ({selectedMembers.length} selected)
            </Text>
            {group.members.map((member) => (
              <TouchableOpacity
                key={member.id}
                style={styles.splitMemberRow}
                onPress={() => toggleMember(member.id)}
              >
                <View style={styles.splitMemberLeft}>
                  <View
                    style={[
                      styles.checkbox,
                      selectedMembers.includes(member.id) && styles.checkboxActive,
                    ]}
                  >
                    {selectedMembers.includes(member.id) && (
                      <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                    )}
                  </View>
                  <Text style={styles.splitMemberName}>{member.name}</Text>
                </View>
                {splitType === 'equal' && selectedMembers.includes(member.id) && (
                  <Text style={styles.splitAmount}>${equalShare}</Text>
                )}
                {splitType === 'custom' && selectedMembers.includes(member.id) && (
                  <View style={styles.customAmountContainer}>
                    <Text style={styles.customAmountPrefix}>$</Text>
                    <TextInput
                      style={styles.customAmountInput}
                      value={customAmounts[member.id] || ''}
                      onChangeText={(text) =>
                        setCustomAmounts((prev) => ({ ...prev, [member.id]: text }))
                      }
                      placeholder="0.00"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="decimal-pad"
                    />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Notes */}
          <View style={styles.section}>
            <Text style={styles.label}>Notes (optional)</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any notes..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving...' : 'Add Expense'}
            </Text>
          </TouchableOpacity>

          <View style={styles.spacer} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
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
  amountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
  },
  currencySymbol: {
    fontSize: 48,
    fontWeight: '300',
    color: '#6B7280',
    marginRight: 4,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: '700',
    color: '#111827',
    minWidth: 100,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  categoryChipActive: {
    backgroundColor: '#3B82F6',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#6B7280',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  memberGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    gap: 8,
  },
  memberChipActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  memberAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberInitial: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  memberName: {
    fontSize: 14,
    color: '#374151',
    maxWidth: 80,
  },
  memberNameActive: {
    color: '#3B82F6',
    fontWeight: '500',
  },
  splitTypeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  splitTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  splitTypeButtonActive: {
    backgroundColor: '#3B82F6',
  },
  splitTypeText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  splitTypeTextActive: {
    color: '#FFFFFF',
  },
  splitMemberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  splitMemberLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  splitMemberName: {
    fontSize: 16,
    color: '#111827',
  },
  splitAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
  },
  customAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  customAmountPrefix: {
    fontSize: 16,
    color: '#6B7280',
  },
  customAmountInput: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    padding: 8,
    minWidth: 60,
    textAlign: 'right',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  spacer: {
    height: 32,
  },
});
