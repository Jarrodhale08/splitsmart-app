import React, { memo } from 'react';
import { View, Text, FlatList, StyleSheet, ViewStyle, TextStyle, TouchableOpacity } from 'react-native';

interface ListItem {
  id: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
}

interface ListProps {
  items: ListItem[];
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: ViewStyle;
  emptyMessage?: string;
  separator?: boolean;
}

function List({
  items,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
  emptyMessage = 'No items to display',
  separator = true,
}: ListProps) {
  const getVariantStyles = (): { container: ViewStyle; text: TextStyle; subtitle: TextStyle } => {
    switch (variant) {
      case 'primary':
        return {
          container: { backgroundColor: '#F3F4F6' },
          text: { color: '#1F2937' },
          subtitle: { color: '#6B7280' },
        };
      case 'secondary':
        return {
          container: { backgroundColor: '#E5E7EB' },
          text: { color: '#374151' },
          subtitle: { color: '#6B7280' },
        };
      case 'outline':
        return {
          container: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D1D5DB' },
          text: { color: '#1F2937' },
          subtitle: { color: '#6B7280' },
        };
      case 'ghost':
        return {
          container: { backgroundColor: 'transparent' },
          text: { color: '#1F2937' },
          subtitle: { color: '#6B7280' },
        };
      case 'danger':
        return {
          container: { backgroundColor: '#FEE2E2' },
          text: { color: '#991B1B' },
          subtitle: { color: '#DC2626' },
        };
      default:
        return {
          container: { backgroundColor: '#F3F4F6' },
          text: { color: '#1F2937' },
          subtitle: { color: '#6B7280' },
        };
    }
  };

  const getSizeStyles = (): { padding: number; fontSize: number; subtitleSize: number } => {
    switch (size) {
      case 'sm':
        return { padding: 8, fontSize: 14, subtitleSize: 12 };
      case 'lg':
        return { padding: 20, fontSize: 18, subtitleSize: 16 };
      case 'md':
      default:
        return { padding: 16, fontSize: 16, subtitleSize: 14 };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  const renderItem = ({ item }: { item: ListItem }) => (
    <TouchableOpacity
      style={[
        styles.itemContainer,
        variantStyles.container,
        { padding: sizeStyles.padding, minHeight: 44 },
        disabled && styles.disabled,
      ]}
      onPress={item.onPress}
      disabled={disabled || !item.onPress}
      accessibilityRole="button"
      accessibilityLabel={item.title}
      accessibilityHint={item.subtitle}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.itemTitle,
          variantStyles.text,
          { fontSize: sizeStyles.fontSize },
        ]}
        numberOfLines={1}
      >
        {item.title}
      </Text>
      {item.subtitle ? (
        <Text
          style={[
            styles.itemSubtitle,
            variantStyles.subtitle,
            { fontSize: sizeStyles.subtitleSize },
          ]}
          numberOfLines={2}
        >
          {item.subtitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );

  const renderSeparator = () => (
    separator ? <View style={styles.separator} /> : null
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>{emptyMessage}</Text>
    </View>
  );

  return (
    <View style={[styles.container, style]}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={renderSeparator}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={items.length === 0 ? styles.emptyContentContainer : undefined}
        accessibilityRole="list"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  itemContainer: {
    borderRadius: 8,
    justifyContent: 'center',
  },
  itemTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  itemSubtitle: {
    fontWeight: '400',
    marginTop: 4,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  disabled: {
    opacity: 0.5,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
    textAlign: 'center',
  },
});

export { List };
export default memo(List);
