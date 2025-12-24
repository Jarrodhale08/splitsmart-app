import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

function EmptyState({
  title = 'No Data',
  message = 'There is nothing to display here yet.',
  icon = 'folder-open-outline',
  variant = 'primary',
  size = 'md',
  style,
}: EmptyStateProps) {
  const containerStyle = [
    styles.container,
    styles[`${size}Container` as keyof typeof styles] as ViewStyle,
    style,
  ];

  const iconSize = size === 'sm' ? 48 : size === 'lg' ? 80 : 64;
  const iconColor = variantColors[variant];

  const titleStyle = [
    styles.title,
    styles[`${size}Title` as keyof typeof styles] as TextStyle,
    { color: iconColor },
  ];

  const messageStyle = [
    styles.message,
    styles[`${size}Message` as keyof typeof styles] as TextStyle,
  ];

  return (
    <View style={containerStyle} accessibilityRole="text" accessibilityLabel={`${title}. ${message}`}>
      <Ionicons name={icon} size={iconSize} color={iconColor} />
      <Text style={titleStyle}>{title}</Text>
      <Text style={messageStyle}>{message}</Text>
    </View>
  );
}

const variantColors = {
  primary: '#3B82F6',
  secondary: '#6B7280',
  outline: '#3B82F6',
  ghost: '#6B7280',
  danger: '#EF4444',
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  smContainer: {
    padding: 16,
  },
  mdContainer: {
    padding: 24,
  },
  lgContainer: {
    padding: 32,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
    color: '#1F2937',
  },
  smTitle: {
    fontSize: 16,
    marginTop: 12,
  },
  mdTitle: {
    fontSize: 18,
    marginTop: 16,
  },
  lgTitle: {
    fontSize: 22,
    marginTop: 20,
  },
  message: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    color: '#6B7280',
    lineHeight: 20,
  },
  smMessage: {
    fontSize: 12,
    marginTop: 6,
    lineHeight: 16,
  },
  mdMessage: {
    fontSize: 14,
    marginTop: 8,
    lineHeight: 20,
  },
  lgMessage: {
    fontSize: 16,
    marginTop: 10,
    lineHeight: 24,
  },
});

export { EmptyState };
export default memo(EmptyState);
