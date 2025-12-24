import React, { memo } from 'react';
import { TextInput, View, Text, StyleSheet, ViewStyle, TextStyle, TextInputProps } from 'react-native';

interface InputProps extends Omit<TextInputProps, 'style'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  error?: string;
  label?: string;
  style?: ViewStyle;
}

function Input({
  variant = 'primary',
  size = 'md',
  disabled = false,
  error,
  label,
  style,
  ...textInputProps
}: InputProps) {
  const variantStyles = {
    primary: styles.variantPrimary,
    secondary: styles.variantSecondary,
    outline: styles.variantOutline,
    ghost: styles.variantGhost,
    danger: styles.variantDanger,
  };

  const sizeStyles = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
  };

  const textSizeStyles = {
    sm: styles.textSm,
    md: styles.textMd,
    lg: styles.textLg,
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text style={styles.label} accessibilityLabel={label}>
          {label}
        </Text>
      )}
      <TextInput
        style={[
          styles.input,
          variantStyles[variant],
          sizeStyles[size],
          textSizeStyles[size],
          disabled && styles.disabled,
          error && styles.errorBorder,
        ]}
        editable={!disabled}
        accessibilityLabel={label || textInputProps.placeholder}
        accessibilityRole="none"
        accessibilityState={{ disabled }}
        placeholderTextColor="#9CA3AF"
        {...textInputProps}
      />
      {error && (
        <Text style={styles.errorText} accessibilityLabel={`Error: ${error}`} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderRadius: 8,
    paddingHorizontal: 12,
    minHeight: 44,
    fontSize: 16,
    color: '#1F2937',
  },
  variantPrimary: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  variantSecondary: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#6B7280',
  },
  variantOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  variantGhost: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  variantDanger: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  sizeSm: {
    minHeight: 36,
    paddingHorizontal: 10,
  },
  sizeMd: {
    minHeight: 44,
    paddingHorizontal: 12,
  },
  sizeLg: {
    minHeight: 52,
    paddingHorizontal: 16,
  },
  textSm: {
    fontSize: 14,
  },
  textMd: {
    fontSize: 16,
  },
  textLg: {
    fontSize: 18,
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: '#F3F4F6',
  },
  errorBorder: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
});

export { Input };
export default memo(Input);
