import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { useCurrency, Currency } from '../contexts/CurrencyContext';

interface CurrencySelectorProps {
  showRateEditor?: boolean;
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ showRateEditor = false }) => {
  const {
    baseCurrency,
    setBaseCurrency,
    conversionRate,
    setConversionRate,
  } = useCurrency();

  const [modalVisible, setModalVisible] = useState(false);
  const [rateInput, setRateInput] = useState(conversionRate.toString());

  const handleCurrencySelect = (currency: Currency) => {
    setBaseCurrency(currency);
    const altCurrency = currency === 'INR' ? 'AED' : 'INR';
    
    Toast.show({
      type: 'success',
      text1: 'Currency Updated',
      text2: `Base: ${currency}, Alternative: ${altCurrency}`,
      position: 'top',
      visibilityTime: 2000,
    });
    
    setModalVisible(false);
  };

  const handleRateUpdate = () => {
    const newRate = parseFloat(rateInput);
    if (isNaN(newRate) || newRate <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Rate',
        text2: 'Please enter a valid conversion rate',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }
    setConversionRate(newRate);
    Toast.show({
      type: 'success',
      text1: 'Rate Updated',
      text2: `1 AED = ${newRate.toFixed(2)} INR`,
      position: 'top',
      visibilityTime: 2000,
    });
  };

  return (
    <>
      <TouchableOpacity
        style={styles.selector}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.currencyText}>
          {baseCurrency === 'INR' ? '₹ INR' : 'AED'}
        </Text>
        <Icon name="chevron-down" size={20} color={COLORS.text} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>Select Base Currency</Text>
            <Text style={styles.modalSubtitle}>The other currency will be used as alternative</Text>

            <View style={styles.currencyGroup}>
              <TouchableOpacity
                style={[
                  styles.currencyOption,
                  baseCurrency === 'INR' && styles.currencyOptionActive,
                ]}
                onPress={() => handleCurrencySelect('INR')}
              >
                <View style={styles.currencyRow}>
                  <Text style={styles.currencySymbol}>₹</Text>
                  <View>
                    <Text style={styles.currencyName}>Indian Rupee</Text>
                    <Text style={styles.currencyCode}>INR (Base)</Text>
                    {baseCurrency === 'INR' && (
                      <Text style={styles.altCurrencyHint}>AED as Alternative</Text>
                    )}
                  </View>
                </View>
                {baseCurrency === 'INR' && (
                  <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.currencyOption,
                  baseCurrency === 'AED' && styles.currencyOptionActive,
                ]}
                onPress={() => handleCurrencySelect('AED')}
              >
                <View style={styles.currencyRow}>
                  <Text style={styles.currencySymbol}>AED</Text>
                  <View>
                    <Text style={styles.currencyName}>UAE Dirham</Text>
                    <Text style={styles.currencyCode}>AED (Base)</Text>
                    {baseCurrency === 'AED' && (
                      <Text style={styles.altCurrencyHint}>INR as Alternative</Text>
                    )}
                  </View>
                </View>
                {baseCurrency === 'AED' && (
                  <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            </View>

            {showRateEditor && (
              <View style={styles.rateEditor}>
                <Text style={styles.rateLabel}>
                  Conversion Rate (1 AED = ? INR)
                </Text>
                <View style={styles.rateInputContainer}>
                  <TextInput
                    style={styles.rateInput}
                    value={rateInput}
                    onChangeText={setRateInput}
                    keyboardType="decimal-pad"
                    placeholder="22.50"
                  />
                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={handleRateUpdate}
                  >
                    <Text style={styles.updateButtonText}>Update</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.rateHint}>
                  Current: 1 AED = {conversionRate.toFixed(2)} INR
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  currencyText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 20,
    width: '85%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  currencyGroup: {
    marginBottom: 12,
  },
  currencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  currencyOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    width: 40,
    textAlign: 'center',
  },
  currencyName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  currencyCode: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  altCurrencyHint: {
    fontSize: 11,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: '600',
  },
  rateEditor: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  rateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  rateInputContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  rateInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  rateHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  closeButton: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
});

export default CurrencySelector;
