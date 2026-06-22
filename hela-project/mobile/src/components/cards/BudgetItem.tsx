import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Typography, FontSize, Spacing, Radius, CategoryMeta } from '../../constants/theme';
import type { BudgetProgress } from '../../types';

interface Props {
  budget: BudgetProgress;
  onPress: () => void;
}

export default function BudgetItem({ budget, onPress }: Props) {
  const meta = CategoryMeta[budget.category];
  const barColor = budget.isOverBudget
    ? Colors.red
    : budget.percentUsed > 80
      ? Colors.amber
      : Colors.green;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.head}>
        <Text style={styles.name}>{meta?.emoji} {meta?.label}</Text>
        <Text style={styles.vals}>
          {Math.round(budget.spent).toLocaleString()} / {Math.round(budget.limit).toLocaleString()}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.min(budget.percentUsed, 100)}%`, backgroundColor: barColor },
          ]}
        />
      </View>
      {budget.isOverBudget && (
        <Text style={styles.overBudget}>Over budget</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgRaised,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  name: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  vals: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.xs,
    color: Colors.text2,
  },
  track: {
    height: 5,
    backgroundColor: Colors.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 10,
  },
  overBudget: {
    fontFamily: Typography.sansMedium,
    fontSize: 10,
    color: Colors.red,
    marginTop: 4,
  },
});
