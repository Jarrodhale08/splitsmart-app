import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';

interface CardProps {
  title?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

function Card({
  title,
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
  textStyle,
}: CardProps) {
  const containerStyles = [
    styles.container,
    styles[`${variant}Container` as keyof typeof styles],
    styles[`${size}Container` as keyof typeof styles],
    disabled && styles.disabledContainer,
    style,
  ];

  const textStyles = [
    styles.text,
    styles[`${variant}Text` as keyof typeof styles],
    styles[`${size}Text` as keyof typeof styles],
    disabled && styles.disabledText,
    textStyle,
  ];

  const content = (
    <>
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : '#3B82F6'}
          size="small"
        />
      ) : (
        <>
          {title && <Text style={textStyles}>{title}</Text>}
          {children}
        </>
      )}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={containerStyles}
        onPress={onPress}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={title || 'Card'}
        accessibilityState={{ disabled: disabled || loading }}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={containerStyles}
      accessibilityRole="text"
      accessibilityLabel={title || 'Card'}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  primaryContainer: {
    backgroundColor: '#3B82F6',
    borderWidth: 0,
  },
  secondaryContainer: {
    backgroundColor: '#6B7280',
    borderWidth: 0,
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  ghostContainer: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  dangerContainer: {
    backgroundColor: '#EF4444',
    borderWidth: 0,
  },
  disabledContainer: {
    opacity: 0.5,
  },
  smContainer: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  mdContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 44,
  },
  lgContainer: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    minHeight: 44,
  },
  text: {
    fontWeight: '600',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#FFFFFF',
  },
  outlineText: {
    color: '#3B82F6',
  },
  ghostText: {
    color: '#3B82F6',
  },
  dangerText: {
    color: '#FFFFFF',
  },
  disabledText: {
    opacity: 0.7,
  },
  smText: {
    fontSize: 14,
  },
  mdText: {
    fontSize: 16,
  },
  lgText: {
    fontSize: 18,
  },
});

export { Card };
export default memo(Card);
