import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { PAYMENT_METHODS } from '../constants/categories';
import { groupAPI, categoryAPI } from '../services/api';
import { useCurrency, Currency } from '../contexts/CurrencyContext';
import { CurrencyAmountInput } from '../components/CurrencyAmountInput';
import { CustomLoader } from '../components/CustomLoader';

const AddGroupExpenseScreen = ({ route, navigation }: any) => {
  const { groupId, group } = route.params;
  const { baseCurrency, convertAndStore } = useCurrency();
  const [amount, setAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(group.currency || baseCurrency);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);

  useEffect(() => {
    loadData();
    
    // Reload data when screen comes into focus (e.g., after accepting invitation)
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    try {
      const [categoriesData, groupDetails] = await Promise.all([
        categoryAPI.getAll(),
        groupAPI.getById(groupId),
      ]);
      
      const expenseCategories = categoriesData.filter((cat: any) => cat.type === 'expense');
      setCategories(expenseCategories);
      setMembers(groupDetails.members || []);
    } catch (error) {
      console.error('Load data error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load data',
        position: 'top',
      });
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const formatDate = (date: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = String(date.getDate()).padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const toggleMember = (memberId: number) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== memberId));
    } else {
      setSelectedMembers([...selectedMembers, memberId]);
    }
  };

  const selectAllMembers = () => {
    if (selectedMembers.length === members.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(members.map(m => m.user_id));
    }
  };

  const splitAmount = selectedMembers.length > 0 ? parseFloat(amount || '0') / selectedMembers.length : 0;

  const handleSave = async () => {
    if (!amount || !category) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill all required fields',
        position: 'top',
      });
      return;
    }

    if (selectedMembers.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please select at least one member to split with',
        position: 'top',
      });
      return;
    }

    try {
      setSaving(true);
      const formattedDate = date.toISOString().split('T')[0];
      const amountValue = parseFloat(amount);
      const { amountInBase, amountInAlt } = convertAndStore(amountValue, selectedCurrency);
      
      await groupAPI.createExpense({
        groupId,
        title: category, // Use category as title
        description,
        totalAmount: amountInBase,
        totalAmountAlt: amountInAlt,
        currency: baseCurrency,
        category,
        paymentMethod,
        date: formattedDate,
        splitWith: selectedMembers,
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: `Expense split among ${selectedMembers.length} member(s)`,
        position: 'top',
        visibilityTime: 2000,
      });
      
      setTimeout(() => navigation.goBack(), 500);
    } catch (error: any) {
      console.error('Error creating group expense:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to create expense',
        position: 'top',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Text style={styles.label}>Category *</Text>
          {categories.length === 0 ? (
            <View style={styles.noCategoriesContainer}>
              <Text style={styles.noCategoriesText}>No categories found</Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    category === cat.name && { backgroundColor: cat.color + '20', borderColor: cat.color },
                  ]}
                  onPress={() => setCategory(cat.name)}
                >
                  <View style={[styles.categoryIconSmall, { backgroundColor: cat.color }]}>
                    <Icon name={cat.icon} size={16} color="#fff" />
                  </View>
                  <Text style={[styles.categoryText, category === cat.name && { color: cat.color }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <CurrencyAmountInput
            label="Total Amount *"
            value={amount}
            onChangeText={setAmount}
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
            showConversion={true}
          />

          <Text style={styles.label}>Split With *</Text>
          <TouchableOpacity 
            style={styles.selectButton}
            onPress={() => setShowMemberModal(true)}
          >
            <View style={styles.selectButtonContent}>
              <Icon name="people" size={20} color={COLORS.primary} />
              <Text style={styles.selectButtonText}>
                {selectedMembers.length === 0 
                  ? 'Select members to split with'
                  : `${selectedMembers.length} member(s) selected`
                }
              </Text>
            </View>
            <Icon name="chevron-forward" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {selectedMembers.length > 0 && (
            <View style={styles.splitSummaryCompact}>
              <Text style={styles.splitSummaryText}>
                {selectedMembers.length} member(s) • {selectedCurrency} {splitAmount.toFixed(2)} each
              </Text>
            </View>
          )}

          <Text style={styles.label}>Payment Method</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {PAYMENT_METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.categoryChip,
                  paymentMethod === method.name && { backgroundColor: COLORS.primary + '20', borderColor: COLORS.primary },
                ]}
                onPress={() => setPaymentMethod(method.name)}
              >
                <Text style={[styles.categoryText, paymentMethod === method.name && { color: COLORS.primary }]}>
                  {method.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Date *</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
            <Icon name="calendar-outline" size={20} color={COLORS.primary} />
            <Text style={styles.dateText}>{formatDate(date)}</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}

          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add notes..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholderTextColor={COLORS.textSecondary}
          />

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <CustomLoader size={24} color="#fff" />
            ) : (
              <>
                <Icon name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Create & Split Expense</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Member Selection Modal */}
      <Modal
        visible={showMemberModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMemberModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Members</Text>
              <TouchableOpacity onPress={() => setShowMemberModal(false)}>
                <Icon name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.selectAllButton} onPress={selectAllMembers}>
              <Icon 
                name={selectedMembers.length === members.length ? 'checkbox' : 'square-outline'} 
                size={20} 
                color={COLORS.primary} 
              />
              <Text style={styles.selectAllText}>
                {selectedMembers.length === members.length ? 'Deselect All' : 'Select All'}
              </Text>
            </TouchableOpacity>

            <ScrollView style={styles.modalScroll}>
              {members.map((member) => {
                const isSelected = selectedMembers.includes(member.user_id);
                return (
                  <TouchableOpacity
                    key={member.user_id}
                    style={[styles.memberItem, isSelected && styles.memberItemSelected]}
                    onPress={() => toggleMember(member.user_id)}
                  >
                    <View style={styles.memberInfo}>
                      <View style={styles.memberAvatar}>
                        <Icon name="person" size={20} color={COLORS.primary} />
                      </View>
                      <View style={styles.memberDetails}>
                        <Text style={styles.memberName}>{member.username}</Text>
                        {isSelected && splitAmount > 0 && (
                          <Text style={styles.memberSplit}>
                            Split: {selectedCurrency} {splitAmount.toFixed(2)}
                          </Text>
                        )}
                      </View>
                    </View>
                    <Icon 
                      name={isSelected ? 'checkmark-circle' : 'ellipse-outline'} 
                      size={24} 
                      color={isSelected ? COLORS.success : COLORS.border} 
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {selectedMembers.length > 0 && (
              <View style={styles.modalSummary}>
                <Text style={styles.splitSummaryLabel}>Split Summary</Text>
                <Text style={styles.splitSummaryText}>
                  {selectedMembers.length} member(s) • {selectedCurrency} {splitAmount.toFixed(2)} each
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.modalDoneButton}
              onPress={() => setShowMemberModal(false)}
            >
              <Text style={styles.modalDoneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoryScroll: {
    marginBottom: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  categoryIconSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectButtonText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  splitSummaryCompact: {
    backgroundColor: COLORS.primary + '10',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modalScroll: {
    maxHeight: 400,
    paddingHorizontal: 20,
  },
  modalSummary: {
    backgroundColor: COLORS.primary + '10',
    padding: 16,
    marginHorizontal: 20,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  modalDoneButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 16,
    alignItems: 'center',
  },
  modalDoneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  membersSection: {
    marginBottom: 16,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  selectAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  memberItemSelected: {
    backgroundColor: COLORS.success + '08',
    borderColor: COLORS.success,
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  memberSplit: {
    fontSize: 13,
    color: COLORS.success,
    marginTop: 2,
  },
  splitSummary: {
    backgroundColor: COLORS.primary + '10',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  splitSummaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  splitSummaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  dateText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  noCategoriesContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  noCategoriesText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});

export default AddGroupExpenseScreen;
