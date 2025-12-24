/**
 * Currency & Display Settings Screen
 * Configure currency and display preferences for SplitSmart
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

type CurrencyOption = {
  id: string;
  symbol: string;
  label: string;
  code: string;
};

type DateFormatOption = {
  id: string;
  label: string;
  example: string;
};

const STORAGE_KEY = 'splitsmart_currency_settings';

export default function CurrencyScreen() {
  const [selectedCurrency, setSelectedCurrency] = useState('usd');
  const [selectedDateFormat, setSelectedDateFormat] = useState('mdy');
  const [roundingMode, setRoundingMode] = useState('nearest');
  const [isSaving, setIsSaving] = useState(false);

  const currencyOptions: CurrencyOption[] = [
    { id: 'usd', symbol: '$', label: 'US Dollar', code: 'USD' },
    { id: 'eur', symbol: '€', label: 'Euro', code: 'EUR' },
    { id: 'gbp', symbol: '£', label: 'British Pound', code: 'GBP' },
    { id: 'cad', symbol: 'C$', label: 'Canadian Dollar', code: 'CAD' },
    { id: 'aud', symbol: 'A$', label: 'Australian Dollar', code: 'AUD' },
    { id: 'jpy', symbol: '¥', label: 'Japanese Yen', code: 'JPY' },
    { id: 'inr', symbol: '₹', label: 'Indian Rupee', code: 'INR' },
  ];

  const dateFormatOptions: DateFormatOption[] = [
    { id: 'mdy', label: 'MM/DD/YYYY', example: '12/23/2024' },
    { id: 'dmy', label: 'DD/MM/YYYY', example: '23/12/2024' },
    { id: 'ymd', label: 'YYYY-MM-DD', example: '2024-12-23' },
  ];

  const roundingOptions = [
    { id: 'nearest', label: 'Round to nearest cent', description: '$10.005 → $10.01' },
    { id: 'up', label: 'Always round up', description: '$10.001 → $10.01' },
    { id: 'down', label: 'Always round down', description: '$10.009 → $10.00' },
  ];

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      const settings = {
        currency: selectedCurrency,
        dateFormat: selectedDateFormat,
        roundingMode,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      Alert.alert('Success', 'Your preferences have been saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save preferences. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [selectedCurrency, selectedDateFormat, roundingMode]);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.content}>
        <Text style={styles.header}>
          Configure your currency and display preferences for expense splitting.
        </Text>

        {/* Currency Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Currency</Text>
          <View style={styles.optionGroup}>
            {currencyOptions.map((currency) => (
              <TouchableOpacity
                key={currency.id}
                style={[
                  styles.option,
                  selectedCurrency === currency.id && styles.optionSelected,
                ]}
                onPress={() => setSelectedCurrency(currency.id)}
              >
                <View style={styles.currencySymbolContainer}>
                  <Text style={styles.currencySymbol}>{currency.symbol}</Text>
                </View>
                <View style={styles.optionContent}>
                  <Text
                    style={[
                      styles.optionLabel,
                      selectedCurrency === currency.id && styles.optionLabelSelected,
                    ]}
                  >
                    {currency.label}
                  </Text>
                  <Text style={styles.optionDescription}>{currency.code}</Text>
                </View>
                {selectedCurrency === currency.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Format */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Date Format</Text>
          <View style={styles.optionGroup}>
            {dateFormatOptions.map((format) => (
              <TouchableOpacity
                key={format.id}
                style={[
                  styles.option,
                  selectedDateFormat === format.id && styles.optionSelected,
                ]}
                onPress={() => setSelectedDateFormat(format.id)}
              >
                <Ionicons name="calendar-outline" size={24} color="#6B7280" />
                <View style={styles.optionContent}>
                  <Text
                    style={[
                      styles.optionLabel,
                      selectedDateFormat === format.id && styles.optionLabelSelected,
                    ]}
                  >
                    {format.label}
                  </Text>
                  <Text style={styles.optionDescription}>e.g., {format.example}</Text>
                </View>
                {selectedDateFormat === format.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Rounding Mode */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Split Rounding</Text>
          <View style={styles.optionGroup}>
            {roundingOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.option,
                  roundingMode === option.id && styles.optionSelected,
                ]}
                onPress={() => setRoundingMode(option.id)}
              >
                <Ionicons name="calculator-outline" size={24} color="#6B7280" />
                <View style={styles.optionContent}>
                  <Text
                    style={[
                      styles.optionLabel,
                      roundingMode === option.id && styles.optionLabelSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={styles.optionDescription}>{option.description}</Text>
                </View>
                {roundingMode === option.id && (
                  <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={24} color="#3B82F6" />
          <Text style={styles.infoText}>
            Currency settings affect how amounts are displayed. Rounding mode determines how split amounts are calculated when they don't divide evenly.
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Ionicons name="checkmark" size={20} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </Text>
        </TouchableOpacity>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 12,
    marginLeft: 4,
  },
  optionGroup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    minHeight: 64,
  },
  optionSelected: {
    backgroundColor: '#EFF6FF',
  },
  currencySymbolContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
  },
  optionContent: {
    flex: 1,
    marginLeft: 12,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  optionLabelSelected: {
    color: '#3B82F6',
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1D4ED8',
    lineHeight: 20,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  spacer: {
    height: 32,
  },
});
