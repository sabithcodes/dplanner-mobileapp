import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Currency = 'INR' | 'AED';

interface CurrencyContextType {
  baseCurrency: Currency;
  alternativeCurrency: Currency;
  displayCurrency: Currency;
  setBaseCurrency: (currency: Currency) => void;
  setAlternativeCurrency: (currency: Currency) => void;
  setDisplayCurrency: (currency: Currency) => void;
  conversionRate: number;
  setConversionRate: (rate: number) => void;
  convertAmount: (amount: number, from: Currency, to: Currency) => number;
  formatAmount: (amount: number, currency?: Currency, showBoth?: boolean) => string;
  formatDualAmount: (amountBase: number, amountAlt: number, showBoth?: boolean) => string;
  getCurrencySymbol: (currency: Currency) => string;
  convertAndStore: (amount: number, inputCurrency: Currency) => { amountInBase: number; amountInAlt: number };
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const BASE_CURRENCY_KEY = '@dsaver_base_currency';
const ALT_CURRENCY_KEY = '@dsaver_alt_currency';
const DISPLAY_CURRENCY_KEY = '@dsaver_display_currency';
const RATE_STORAGE_KEY = '@dsaver_conversion_rate';
const DEFAULT_AED_TO_INR = 22.5; // Default conversion rate

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [baseCurrency, setBaseCurrencyState] = useState<Currency>('INR');
  const [alternativeCurrency, setAlternativeCurrencyState] = useState<Currency>('AED');
  const [displayCurrency, setDisplayCurrencyState] = useState<Currency>('INR');
  const [conversionRate, setConversionRateState] = useState<number>(DEFAULT_AED_TO_INR);

  // Load saved currency preferences on mount
  useEffect(() => {
    loadCurrencyPreferences();
  }, []);

  const loadCurrencyPreferences = async () => {
    try {
      const [savedBase, savedAlt, savedDisplay, savedRate] = await Promise.all([
        AsyncStorage.getItem(BASE_CURRENCY_KEY),
        AsyncStorage.getItem(ALT_CURRENCY_KEY),
        AsyncStorage.getItem(DISPLAY_CURRENCY_KEY),
        AsyncStorage.getItem(RATE_STORAGE_KEY)
      ]);
      
      if (savedBase) setBaseCurrencyState(savedBase as Currency);
      if (savedAlt) setAlternativeCurrencyState(savedAlt as Currency);
      if (savedDisplay) setDisplayCurrencyState(savedDisplay as Currency);
      if (savedRate) setConversionRateState(parseFloat(savedRate));
    } catch (error) {
      console.error('Error loading currency preferences:', error);
    }
  };

  const setBaseCurrency = async (currency: Currency) => {
    try {
      await AsyncStorage.setItem(BASE_CURRENCY_KEY, currency);
      setBaseCurrencyState(currency);
      // Auto-set alternative currency
      const alt = currency === 'INR' ? 'AED' : 'INR';
      await setAlternativeCurrency(alt);
    } catch (error) {
      console.error('Error saving base currency:', error);
    }
  };

  const setAlternativeCurrency = async (currency: Currency) => {
    try {
      await AsyncStorage.setItem(ALT_CURRENCY_KEY, currency);
      setAlternativeCurrencyState(currency);
    } catch (error) {
      console.error('Error saving alternative currency:', error);
    }
  };

  const setDisplayCurrency = async (currency: Currency) => {
    try {
      await AsyncStorage.setItem(DISPLAY_CURRENCY_KEY, currency);
      setDisplayCurrencyState(currency);
    } catch (error) {
      console.error('Error saving display currency:', error);
    }
  };

  const setConversionRate = async (rate: number) => {
    try {
      await AsyncStorage.setItem(RATE_STORAGE_KEY, rate.toString());
      setConversionRateState(rate);
    } catch (error) {
      console.error('Error saving conversion rate:', error);
    }
  };

  const getCurrencySymbol = (currency: Currency): string => {
    return currency === 'AED' ? 'AED' : '₹';
  };

  const convertAmount = (amount: number, from: Currency, to: Currency): number => {
    if (from === to) return amount;
    
    if (from === 'AED' && to === 'INR') {
      return amount * conversionRate;
    } else if (from === 'INR' && to === 'AED') {
      return amount / conversionRate;
    }
    
    return amount;
  };

  const convertAndStore = (amount: number, inputCurrency: Currency): { amountInBase: number; amountInAlt: number } => {
    // Always store amount in base currency
    const amountInBase = inputCurrency === baseCurrency 
      ? amount 
      : convertAmount(amount, inputCurrency, baseCurrency);
    
    // Always calculate alternative amount from base
    const amountInAlt = convertAmount(amountInBase, baseCurrency, alternativeCurrency);

    return { amountInBase, amountInAlt };
  };

  const formatDualAmount = (amountBase: number, amountAlt: number, showBoth: boolean = true): string => {
    // If amountAlt is 0 or null, calculate it from base
    let altAmount = amountAlt;
    if (!amountAlt || amountAlt === 0) {
      altAmount = convertAmount(amountBase, baseCurrency, alternativeCurrency);
    }
    
    // Format with base currency as primary
    const baseFormatted = formatAmount(amountBase, baseCurrency, false);
    
    if (!showBoth) return baseFormatted;
    
    const altFormatted = formatAmount(altAmount, alternativeCurrency, false);
    return `${baseFormatted} (${altFormatted})`;
  };

  const formatAmount = (amount: number, currency: Currency = displayCurrency, showBoth: boolean = false): string => {
    const absAmount = Math.abs(amount);
    const parts = absAmount.toFixed(2).split('.');
    const integerPart = parts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
    const symbol = getCurrencySymbol(currency);
    const sign = amount < 0 ? '-' : '';
    // Add space after AED, no space for INR (₹)
    const formatted = currency === 'AED' 
      ? `${sign}${symbol} ${integerPart}`
      : `${sign}${symbol}${integerPart}`;

    if (showBoth && currency !== (currency === baseCurrency ? alternativeCurrency : baseCurrency)) {
      const otherCurrency = currency === baseCurrency ? alternativeCurrency : baseCurrency;
      const convertedAmount = convertAmount(amount, currency, otherCurrency);
      const otherSymbol = getCurrencySymbol(otherCurrency);
      const otherParts = Math.abs(convertedAmount).toFixed(2).split('.');
      const otherInteger = otherParts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
      const otherSign = convertedAmount < 0 ? '-' : '';
      const otherFormatted = otherCurrency === 'AED'
        ? `${otherSign}${otherSymbol} ${otherInteger}`
        : `${otherSign}${otherSymbol}${otherInteger}`;
      return `${formatted} (${otherFormatted})`;
    }

    return formatted;
  };

  return (
    <CurrencyContext.Provider
      value={{
        baseCurrency,
        alternativeCurrency,
        displayCurrency,
        setBaseCurrency,
        setAlternativeCurrency,
        setDisplayCurrency,
        conversionRate,
        setConversionRate,
        convertAmount,
        formatAmount,
        formatDualAmount,
        getCurrencySymbol,
        convertAndStore,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
