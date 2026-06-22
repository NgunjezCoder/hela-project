import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { Colors, Typography, FontSize, Spacing, CategoryMeta } from '../../constants/theme';
import type { Transaction } from '../../types';

interface Props {
  transaction: Transaction;
  onPress: () => void;
}

export default function TransactionItem({ transaction: tx, onPress }: Props) {
  const isIncome = tx.topCategory === 'INCOME';
  const isCharge = tx.topCategory === 'CHARGES';
  const meta = tx.spendingCategory
    ? CategoryMeta[tx.spendingCategory]
    : isIncome
      ? CategoryMeta.INCOME
      : CategoryMeta.CHARGES;

  const amountColor = isIncome ? Colors.green : isCharge ? Colors.red : Colors.red;
  const sign = isIncome ? '+' : '−';

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.left}>
        <View style={[styles.iconBox, { backgroundColor: `${meta?.color}18` }]}>
          <Text style={styles.icon}>{meta?.emoji ?? '🔵'}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {tx.counterparty ?? 'Unknown'}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.category}>
              {meta?.label ?? 'Uncategorized'}
            </Text>
            {tx.needsReview && <View style={styles.reviewDot} />}
          </View>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={[styles.amount, { color: amountColor }]}>
          {sign}{tx.amount.toLocaleString('en-KE', { minimumFractionDigits: 0 })}
        </Text>
        <Text style={styles.time}>
          {format(new Date(tx.transactedAt), 'MMM d, h:mm a')}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 16 },
  info: { flex: 1 },
  name: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  category: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
  },
  reviewDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.amber,
  },
  right: { alignItems: 'flex-end' },
  amount: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.sm,
  },
  time: {
    fontFamily: Typography.monoRegular,
    fontSize: 9,
    color: Colors.text3,
  },
});
