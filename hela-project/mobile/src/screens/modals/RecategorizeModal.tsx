import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing, Radius, CategoryMeta } from '../../constants/theme';
import type { SpendingCategory } from '../../types';

const CATEGORIES = Object.entries(CategoryMeta)
  .filter(([k]) => !['CHARGES', 'INCOME'].includes(k))
  .map(([key, meta]) => ({ key: key as SpendingCategory, ...meta }));

export default function RecategorizeModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { transactionId, counterparty } = route.params;
  const queryClient = useQueryClient();

  const [selected, setSelected] = useState<SpendingCategory | null>(null);
  const [remember, setRemember] = useState(true);

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      transactionsApi.categorize(transactionId, {
        topCategory: 'SPENDING',
        spendingCategory: selected!,
        rememberMerchant: remember,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      navigation.goBack();
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Categorize</Text>
        <TouchableOpacity
          onPress={() => selected && mutate()}
          disabled={!selected || isPending}
        >
          {isPending
            ? <ActivityIndicator color={Colors.green} size="small" />
            : <Text style={[styles.done, !selected && styles.doneDim]}>Done</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Merchant chip */}
      <View style={styles.merchantRow}>
        <Text style={styles.merchantLabel}>What is</Text>
        <View style={styles.merchantChip}>
          <Text style={styles.merchantName}>{counterparty}</Text>
        </View>
        <Text style={styles.merchantLabel}>?</Text>
      </View>

      <ScrollView contentContainerStyle={styles.grid}>
        {CATEGORIES.map(cat => {
          const isSelected = selected === cat.key;
          return (
            <TouchableOpacity
              key={cat.key}
              style={[styles.catBtn, isSelected && styles.catBtnSelected]}
              onPress={() => setSelected(cat.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.catEmoji}>{cat.emoji}</Text>
              <Text style={[styles.catLabel, isSelected && styles.catLabelSelected]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Remember toggle */}
      <View style={styles.rememberRow}>
        <View style={styles.rememberLeft}>
          <Text style={styles.rememberTitle}>Remember this merchant</Text>
          <Text style={styles.rememberSub}>
            Auto-categorize future transactions from {counterparty}
          </Text>
        </View>
        <Switch
          value={remember}
          onValueChange={setRemember}
          trackColor={{ true: Colors.green, false: Colors.border }}
          thumbColor="#fff"
        />
      </View>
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
  done: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.green,
  },
  doneDim: { opacity: 0.4 },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
  },
  merchantLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
  merchantChip: {
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  merchantName: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.base,
    color: Colors.text1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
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
  catEmoji: { fontSize: 22 },
  catLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: 10,
    color: Colors.text2,
    textAlign: 'center',
  },
  catLabelSelected: { color: Colors.green },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.bgCard,
    gap: Spacing.base,
  },
  rememberLeft: { flex: 1 },
  rememberTitle: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  rememberSub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    marginTop: 2,
  },
});
