import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useCurrency } from '../contexts/CurrencyContext';
import { COLORS } from '../constants/colors';

interface AmountDisplayProps {
  amountBase: number;
  amountAlt?: number;
  style?: ViewStyle;
  baseStyle?: TextStyle;
  altStyle?: TextStyle;
  showAlternative?: boolean;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export const AmountDisplay: React.FC<AmountDisplayProps> = ({
  amountBase,
  amountAlt,
  style,
  baseStyle,
  altStyle,
  showAlternative = true,
  size = 'medium',
  color = COLORS.text,
  align = 'left',
}) => {
  const { baseCurrency, alternativeCurrency, convertAmount, getCurrencySymbol } = useCurrency();

  // Calculate alternative amount if not provided
  const altAmount = amountAlt || convertAmount(amountBase, baseCurrency, alternativeCurrency);

  // Format base amount
  const formatNumber = (num: number) => {
    const absNum = Math.abs(num);
    return absNum.toFixed(0).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
  };

  const baseSymbol = getCurrencySymbol(baseCurrency);
  const altSymbol = getCurrencySymbol(alternativeCurrency);
  const sign = amountBase < 0 ? '-' : '';

  const baseFormatted = baseCurrency === 'AED'
    ? `${sign}${baseSymbol} ${formatNumber(amountBase)}`
    : `${sign}${baseSymbol}${formatNumber(amountBase)}`;

  const altFormatted = alternativeCurrency === 'AED'
    ? `${altSymbol} ${formatNumber(altAmount)}`
    : `${altSymbol}${formatNumber(altAmount)}`;

  // Size configurations
  const sizeConfig = {
    small: { base: 14, alt: 11 },
    medium: { base: 18, alt: 13 },
    large: { base: 28, alt: 16 },
    xlarge: { base: 36, alt: 18 },
  };

  const sizes = sizeConfig[size];

  // Dynamic background color based on text color
  const isLightText = color === '#fff' || color === '#ffffff' || color.toLowerCase().includes('fff');
  const altBackgroundColor = isLightText 
    ? 'rgba(255, 255, 255, 0.2)' 
    : 'rgba(0, 0, 0, 0.08)';
  const altTextColor = isLightText ? '#fff' : COLORS.textSecondary;

  return (
    <View style={[styles.container, style, { alignItems: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start' }]}>
      <Text style={[
        styles.baseAmount,
        { fontSize: sizes.base, color },
        baseStyle
      ]}>
        {baseFormatted}
      </Text>
      {showAlternative && (
        <View style={[styles.altContainer, { backgroundColor: altBackgroundColor }]}>
          <Text style={[
            styles.altAmount,
            { fontSize: sizes.alt, color: altTextColor },
            altStyle
          ]}>
            ≈ {altFormatted}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
  baseAmount: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  altContainer: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  altAmount: {
    fontWeight: '600',
    opacity: 0.95,
  },
});
