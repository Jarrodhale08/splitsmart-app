import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle, ImageStyle } from 'react-native';

interface AvatarProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  initials?: string;
  imageUri?: string;
  style?: ViewStyle;
}

function Avatar({
  size = 'md',
  variant = 'primary',
  initials,
  imageUri,
  style,
}: AvatarProps) {
  const containerStyle = useMemo(() => {
    const sizeStyles = styles[`container_${size}`];
    const variantStyles = styles[`variant_${variant}`];
    return [styles.container, sizeStyles, variantStyles, style];
  }, [size, variant, style]);

  const textStyle = useMemo(() => {
    const sizeTextStyles = styles[`text_${size}`];
    const variantTextStyles = styles[`text_${variant}`];
    return [styles.text, sizeTextStyles, variantTextStyles];
  }, [size, variant]);

  const displayInitials = useMemo(() => {
    if (!initials) return '?';
    return initials.slice(0, 2).toUpperCase();
  }, [initials]);

  return (
    <View
      style={containerStyle}
      accessibilityRole="image"
      accessibilityLabel={`Avatar ${initials || 'user'}`}
    >
      <Text style={textStyle}>{displayInitials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  container_sm: {
    width: 32,
    height: 32,
    minHeight: 32,
    minWidth: 32,
  },
  container_md: {
    width: 44,
    height: 44,
    minHeight: 44,
    minWidth: 44,
  },
  container_lg: {
    width: 64,
    height: 64,
    minHeight: 44,
    minWidth: 44,
  },
  variant_primary: {
    backgroundColor: '#3B82F6',
  },
  variant_secondary: {
    backgroundColor: '#6B7280',
  },
  variant_outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  variant_ghost: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  variant_danger: {
    backgroundColor: '#EF4444',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  text_sm: {
    fontSize: 12,
  },
  text_md: {
    fontSize: 16,
  },
  text_lg: {
    fontSize: 24,
  },
  text_primary: {
    color: '#FFFFFF',
  },
  text_secondary: {
    color: '#FFFFFF',
  },
  text_outline: {
    color: '#3B82F6',
  },
  text_ghost: {
    color: '#3B82F6',
  },
  text_danger: {
    color: '#FFFFFF',
  },
});

export { Avatar };
export default memo(Avatar);
