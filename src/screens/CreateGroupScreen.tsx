import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { CustomLoader } from '../components/CustomLoader';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { groupAPI, authAPI } from '../services/api';

const CreateGroupScreen = ({ navigation }: any) => {
  const { baseCurrency, alternativeCurrency } = useCurrency();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState(baseCurrency);
  const [inviteEmails, setInviteEmails] = useState<string[]>(['']);
  const [emailSuggestions, setEmailSuggestions] = useState<{[key: number]: any[]}>({});
  const [emailStatuses, setEmailStatuses] = useState<{[key: number]: {loading: boolean, error: boolean}}>({});
  const [saving, setSaving] = useState(false);
  const searchTimeouts = useRef<{[key: number]: ReturnType<typeof setTimeout>}>({});

  const addEmailField = () => {
    setInviteEmails([...inviteEmails, '']);
  };

  const updateEmail = (index: number, value: string) => {
    const updated = [...inviteEmails];
    updated[index] = value;
    setInviteEmails(updated);

    // Clear previous timeout
    if (searchTimeouts.current[index]) {
      clearTimeout(searchTimeouts.current[index]);
    }

    // Clear status and suggestions if email is empty or too short
    if (!value.trim() || value.length < 2) {
      setEmailStatuses(prev => {
        const newStatuses = {...prev};
        delete newStatuses[index];
        return newStatuses;
      });
      setEmailSuggestions(prev => {
        const newSuggestions = {...prev};
        delete newSuggestions[index];
        return newSuggestions;
      });
      return;
    }

    // Set loading state
    setEmailStatuses(prev => ({
      ...prev,
      [index]: { loading: true, error: false }
    }));

    // Debounce search
    searchTimeouts.current[index] = setTimeout(async () => {
      try {
        const result = await authAPI.searchByEmail(value.trim());
        
        // Handle both new format (users array) and old format (exists/user)
        let users: any[] = [];
        if (result.users && Array.isArray(result.users)) {
          // New format
          users = result.users;
        } else if (result.exists && result.user) {
          // Old format - convert to array
          users = [result.user];
        }
        
        // Filter out current user and already selected emails
        const filteredUsers = users.filter(u => {
          // Exclude current logged-in user
          if (user && u.email === user.email) {
            return false;
          }
          // Exclude emails already selected in other fields
          return !inviteEmails.some((selectedEmail, idx) => 
            idx !== index && selectedEmail.toLowerCase() === u.email.toLowerCase()
          );
        });
        
        setEmailStatuses(prev => ({
          ...prev,
          [index]: { loading: false, error: false }
        }));
        setEmailSuggestions(prev => ({
          ...prev,
          [index]: filteredUsers
        }));
      } catch (error: any) {
        console.error('Email search error:', error);
        console.error('Error details:', error.response?.data);
        setEmailStatuses(prev => ({
          ...prev,
          [index]: { loading: false, error: true }
        }));
        setEmailSuggestions(prev => {
          const newSuggestions = {...prev};
          delete newSuggestions[index];
          return newSuggestions;
        });
      }
    }, 300);
  };

  const selectSuggestion = (index: number, email: string) => {
    const updated = [...inviteEmails];
    updated[index] = email;
    setInviteEmails(updated);
    // Clear suggestions and status after selection
    setEmailSuggestions(prev => {
      const newSuggestions = {...prev};
      delete newSuggestions[index];
      return newSuggestions;
    });
    setEmailStatuses(prev => {
      const newStatuses = {...prev};
      delete newStatuses[index];
      return newStatuses;
    });
  };

  const removeEmail = (index: number) => {
    if (inviteEmails.length > 1) {
      setInviteEmails(inviteEmails.filter((_, i) => i !== index));
      // Clear timeout and status for removed email
      if (searchTimeouts.current[index]) {
        clearTimeout(searchTimeouts.current[index]);
        delete searchTimeouts.current[index];
      }
      setEmailStatuses(prev => {
        const newStatuses = {...prev};
        delete newStatuses[index];
        return newStatuses;
      });
      setEmailSuggestions(prev => {
        const newSuggestions = {...prev};
        delete newSuggestions[index];
        return newSuggestions;
      });
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup timeouts on unmount
      Object.values(searchTimeouts.current).forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please enter a group name',
        position: 'top',
      });
      return;
    }

    const validEmails = inviteEmails.filter(email => email.trim() !== '');

    setSaving(true);
    try {
      await groupAPI.create({
        name: name.trim(),
        description: description.trim() || undefined,
        currency,
        inviteEmails: validEmails.length > 0 ? validEmails : undefined,
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: `Group created${validEmails.length > 0 ? ` and ${validEmails.length} invitation(s) sent` : ''}`,
        position: 'top',
      });

      setTimeout(() => navigation.goBack(), 500);
    } catch (error: any) {
      console.error('Create group error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to create group',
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
          <Text style={styles.label}>Group Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Family Expenses, Trip to Bali"
            value={name}
            onChangeText={setName}
            placeholderTextColor={COLORS.textSecondary}
          />

          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="What's this group for?"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholderTextColor={COLORS.textSecondary}
          />

          <Text style={styles.label}>Currency</Text>
          <View style={styles.currencyContainer}>
            <TouchableOpacity
              style={[styles.currencyOption, currency === baseCurrency && styles.currencyOptionActive]}
              onPress={() => setCurrency(baseCurrency)}
            >
              <Text style={[styles.currencyText, currency === baseCurrency && styles.currencyTextActive]}>
                {baseCurrency}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.currencyOption, currency === alternativeCurrency && styles.currencyOptionActive]}
              onPress={() => setCurrency(alternativeCurrency)}
            >
              <Text style={[styles.currencyText, currency === alternativeCurrency && styles.currencyTextActive]}>
                {alternativeCurrency}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inviteSection}>
            <View style={styles.inviteHeader}>
              <Text style={styles.label}>Invite Members (Optional)</Text>
              <TouchableOpacity onPress={addEmailField} style={styles.addEmailButton}>
                <Icon name="add-circle" size={20} color={COLORS.primary} />
                <Text style={styles.addEmailText}>Add Email</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.inviteHint}>Enter email addresses of DSaver users you want to invite</Text>

            {inviteEmails.map((email, index) => {
              const status = emailStatuses[index];
              const suggestions = emailSuggestions[index] || [];
              const hasContent = suggestions.length > 0 || (status && !status.loading && email.length >= 2);
              return (
                <View key={index} style={styles.emailFieldWrapper}>
                  {status?.error && (
                    <View style={styles.errorBanner}>
                      <Icon name="alert-circle" size={16} color={COLORS.danger} />
                      <Text style={styles.errorBannerText}>Not available - Service error</Text>
                    </View>
                  )}
                  <View style={styles.emailRow}>
                    <View style={styles.emailInputContainer}>
                      <TextInput
                        style={[styles.input, styles.emailInput]}
                        placeholder="member@example.com"
                        value={email}
                        onChangeText={(value) => updateEmail(index, value)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        placeholderTextColor={COLORS.textSecondary}
                      />
                      {status?.loading && (
                        <View style={styles.emailStatusIcon}>
                          <CustomLoader size={16} color={COLORS.primary} />
                        </View>
                      )}
                    </View>
                    {inviteEmails.length > 1 && (
                      <TouchableOpacity onPress={() => removeEmail(index)} style={styles.removeButton}>
                        <Icon name="close-circle" size={24} color={COLORS.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                  {!status?.loading && suggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                      {suggestions.map((user) => (
                        <TouchableOpacity
                          key={user.id}
                          style={styles.suggestionItem}
                          onPress={() => selectSuggestion(index, user.email)}
                        >
                          <View style={styles.suggestionContent}>
                            <Icon name="person-circle" size={20} color={COLORS.primary} />
                            <View style={styles.suggestionTextContainer}>
                              <Text style={styles.suggestionUsername}>{user.username}</Text>
                              <Text style={styles.suggestionEmail}>{user.email}</Text>
                            </View>
                          </View>
                          <Icon name="chevron-forward" size={16} color={COLORS.textSecondary} />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {!status?.loading && !status?.error && email.length >= 2 && suggestions.length === 0 && status && (
                    <View style={styles.noResultsContainer}>
                      <Icon name="search" size={16} color={COLORS.textSecondary} />
                      <Text style={styles.noResultsText}>No users found</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.createButton, saving && styles.createButtonDisabled]}
            onPress={handleCreate}
            disabled={saving}
          >
            {saving ? (
              <CustomLoader size={24} color="#fff" />
            ) : (
              <>
                <Icon name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.createButtonText}>Create Group</Text>
              </>
            )}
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
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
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
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  currencyContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  currencyOption: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  currencyOptionActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  currencyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  currencyTextActive: {
    color: COLORS.primary,
  },
  inviteSection: {
    marginBottom: 24,
  },
  inviteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  addEmailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addEmailText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  inviteHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  emailFieldWrapper: {
    marginBottom: 12,
  },
  emailInputContainer: {
    flex: 1,
    position: 'relative',
  },
  emailInput: {
    marginBottom: 0,
    paddingRight: 40,
  },
  emailStatusIcon: {
    position: 'absolute',
    right: 12,
    top: 16,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.danger + '15',
    borderRadius: 8,
    marginBottom: 8,
  },
  errorBannerText: {
    fontSize: 12,
    color: COLORS.danger,
    fontWeight: '500',
  },
  suggestionsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  suggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  suggestionTextContainer: {
    flex: 1,
  },
  suggestionUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  suggestionEmail: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  noResultsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginTop: 8,
  },
  noResultsText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  userFoundContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.success + '15',
    borderRadius: 8,
    marginBottom: 12,
  },
  userFoundText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '500',
  },
  userNotFoundContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.danger + '15',
    borderRadius: 8,
    marginBottom: 12,
  },
  userNotFoundText: {
    fontSize: 12,
    color: COLORS.danger,
    fontWeight: '500',
  },
  removeButton: {
    padding: 4,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CreateGroupScreen;
