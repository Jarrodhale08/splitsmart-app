import React, { memo } from 'react';
import { View, Text, TextInput, StyleSheet, ViewStyle, TextStyle, TextInputProps } from 'react-native';

interface FormFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: ViewStyle;
  inputStyle?: TextStyle;
}

function Form({
  label,
  error,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
  inputStyle,
  ...textInputProps
}: FormFieldProps) {
  const containerStyle = [
    styles.container,
    styles[`container_${size}`],
    style,
  ];

  const inputContainerStyle = [
    styles.inputContainer,
    styles[`inputContainer_${variant}`],
    styles[`inputContainer_${size}`],
    error && styles.inputContainer_error,
    disabled && styles.inputContainer_disabled,
  ];

  const textStyle = [
    styles.input,
    styles[`input_${size}`],
    styles[`input_${variant}`],
    disabled && styles.input_disabled,
    inputStyle,
  ];

  const labelStyle = [
    styles.label,
    styles[`label_${size}`],
    error && styles.label_error,
  ];

  const errorStyle = [
    styles.errorText,
    styles[`errorText_${size}`],
  ];

  return (
    <View style={containerStyle}>
      {label && (
        <Text style={labelStyle} accessibilityLabel={`${label} label`}>
          {label}
        </Text>
      )}
      <View style={inputContainerStyle}>
        <TextInput
          {...textInputProps}
          style={textStyle}
          editable={!disabled}
          accessibilityLabel={label || 'Form input'}
          accessibilityHint={error || undefined}
          accessibilityState={{ disabled }}
          placeholderTextColor="#9CA3AF"
        />
      </View>
      {error && (
        <Text style={errorStyle} accessibilityLabel={`${label || 'Input'} error: ${error}`}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  container_sm: {
    marginBottom: 12,
  },
  container_md: {
    marginBottom: 16,
  },
  container_lg: {
    marginBottom: 20,
  },
  label: {
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  label_sm: {
    fontSize: 12,
    marginBottom: 4,
  },
  label_md: {
    fontSize: 14,
    marginBottom: 6,
  },
  label_lg: {
    fontSize: 16,
    marginBottom: 8,
  },
  label_error: {
    color: '#EF4444',
  },
  inputContainer: {
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  inputContainer_sm: {
    minHeight: 36,
    paddingHorizontal: 10,
  },
  inputContainer_md: {
    minHeight: 44,
    paddingHorizontal: 12,
  },
  inputContainer_lg: {
    minHeight: 52,
    paddingHorizontal: 16,
  },
  inputContainer_primary: {
    backgroundColor: '#FFFFFF',
    borderColor: '#3B82F6',
  },
  inputContainer_secondary: {
    backgroundColor: '#F3F4F6',
    borderColor: '#6B7280',
  },
  inputContainer_outline: {
    backgroundColor: 'transparent',
    borderColor: '#D1D5DB',
  },
  inputContainer_ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  inputContainer_danger: {
    backgroundColor: '#FFFFFF',
    borderColor: '#EF4444',
  },
  inputContainer_error: {
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  inputContainer_disabled: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
    opacity: 0.6,
  },
  input: {
    color: '#1F2937',
    fontWeight: '400',
  },
  input_sm: {
    fontSize: 13,
    paddingVertical: 6,
  },
  input_md: {
    fontSize: 15,
    paddingVertical: 10,
  },
  input_lg: {
    fontSize: 17,
    paddingVertical: 12,
  },
  input_primary: {
    color: '#1F2937',
  },
  input_secondary: {
    color: '#374151',
  },
  input_outline: {
    color: '#1F2937',
  },
  input_ghost: {
    color: '#1F2937',
  },
  input_danger: {
    color: '#DC2626',
  },
  input_disabled: {
    color: '#9CA3AF',
  },
  errorText: {
    color: '#EF4444',
    fontWeight: '500',
    marginTop: 4,
  },
  errorText_sm: {
    fontSize: 11,
  },
  errorText_md: {
    fontSize: 12,
  },
  errorText_lg: {
    fontSize: 13,
  },
});

export { Form };
export default memo(Form);
