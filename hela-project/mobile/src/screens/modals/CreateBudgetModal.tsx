import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing, Radius, CategoryMeta } from '../../constants/theme';
import type { SpendingCategory } from '../../types';

const CATEGORIES = Object.entries(CategoryMeta)
  .filter(([k]) => !['CHARGES', 'INCOME'].includes(k))
  .map(([key, meta]) => ({ key: key as SpendingCategory, ...meta }));

export default function CreateBudgetModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const queryClient = useQueryClient();

  const [category, setCategory] = useState<SpendingCategory | null>(
    route.params?.category ?? null
  );
  const [amount, setAmount] = useState('');

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      budgetsApi.createOrUpdate({
        category: category!,
        amountLimit: parseFloat(amount),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigation.goBack();
    },
  });

  const canSave = category && amount && parseFloat(amount) > 0 && !isPending;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Set Budget</Text>
        <TouchableOpacity onPress={() => canSave && mutate()} disabled={!canSave}>
          {isPending
            ? <ActivityIndicator color={Colors.green} size="small" />
            : <Text style={[styles.save, !canSave && styles.saveDim]}>Save</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Amount input */}
        <Text style={styles.fieldLabel}>Monthly limit (KES)</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amountPrefix}>KES</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={Colors.text3}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            autoFocus={!!route.params?.category}
          />
        </View>

        {/* Category picker */}
        <Text style={styles.fieldLabel}>Category</Text>
        <View style={styles.grid}>
          {CATEGORIES.map(cat => {
            const isSelected = category === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.catBtn, isSelected && styles.catBtnSelected]}
                onPress={() => setCategory(cat.key)}
                activeOpacity={0.7}
              >
                <Text style={styles.catEmoji}>{cat.emoji}</Text>
                <Text style={[styles.catLabel, isSelected && styles.catLabelSelected]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  title: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.text1,
  },
  save: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.green,
  },
  saveDim: { opacity: 0.4 },
  content: {
    padding: Spacing.base,
  },
  fieldLabel: {
    fontFamily: Typography.monoRegular,
    fontSize: 10,
    color: Colors.text3,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: Spacing.sm,
    marginTop: Spacing.base,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  amountPrefix: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  amountInput: {
    flex: 1,
    fontFamily: Typography.monoBold,
    fontSize: FontSize.xl,
    color: Colors.text1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  catBtn: {
    width: '30%',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  catBtnSelected: {
    borderColor: Colors.green,
    backgroundColor: Colors.greenDim,
  },
  catEmoji: { fontSize: 20 },
  catLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: 10,
    color: Colors.text2,
    textAlign: 'center',
  },
  catLabelSelected: { color: Colors.green },
});
