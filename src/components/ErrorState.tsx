import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

function ErrorState({
  title = 'Something went wrong',
  message = 'An error occurred. Please try again.',
  onRetry,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
}: ErrorStateProps) {
  const containerStyle = [
    styles.container,
    styles[`container_${size}`],
    style,
  ];

  const buttonStyle = [
    styles.button,
    styles[`button_${variant}`],
    styles[`button_${size}`],
    (disabled || loading) && styles.button_disabled,
  ];

  const textStyle = [
    styles.text,
    styles[`text_${size}`],
  ];

  const buttonTextStyle = [
    styles.buttonText,
    styles[`buttonText_${variant}`],
    styles[`buttonText_${size}`],
  ];

  return (
    <View style={containerStyle} accessibilityRole="alert">
      <Text style={[textStyle, styles.title]} accessibilityLabel={title}>
        {title}
      </Text>
      <Text style={[textStyle, styles.message]} accessibilityLabel={message}>
        {message}
      </Text>
      {onRetry && (
        <TouchableOpacity
          style={buttonStyle}
          onPress={onRetry}
          disabled={disabled || loading}
          accessibilityRole="button"
          accessibilityLabel={loading ? 'Retrying...' : 'Retry'}
          accessibilityState={{ disabled: disabled || loading }}
        >
          <Text style={buttonTextStyle}>
            {loading ? 'Retrying...' : 'Retry'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  container_sm: {
    padding: 12,
  },
  container_md: {
    padding: 16,
  },
  container_lg: {
    padding: 24,
  },
  title: {
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    color: '#6B7280',
    marginBottom: 16,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
  },
  text_sm: {
    fontSize: 14,
  },
  text_md: {
    fontSize: 16,
  },
  text_lg: {
    fontSize: 18,
  },
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  button_sm: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  button_md: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  button_lg: {
    minHeight: 52,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  button_primary: {
    backgroundColor: '#3B82F6',
  },
  button_secondary: {
    backgroundColor: '#6B7280',
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  button_ghost: {
    backgroundColor: 'transparent',
  },
  button_danger: {
    backgroundColor: '#EF4444',
  },
  button_disabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontWeight: '600',
  },
  buttonText_sm: {
    fontSize: 14,
  },
  buttonText_md: {
    fontSize: 16,
  },
  buttonText_lg: {
    fontSize: 18,
  },
  buttonText_primary: {
    color: '#FFFFFF',
  },
  buttonText_secondary: {
    color: '#FFFFFF',
  },
  buttonText_outline: {
    color: '#3B82F6',
  },
  buttonText_ghost: {
    color: '#3B82F6',
  },
  buttonText_danger: {
    color: '#FFFFFF',
  },
});

export { ErrorState };
export default memo(ErrorState);
