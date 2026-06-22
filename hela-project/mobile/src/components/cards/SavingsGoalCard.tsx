import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';
import type { SavingsGoal } from '../../types';

interface Props {
  goal: SavingsGoal;
  onPress: () => void;
}

export default function SavingsGoalCard({ goal, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.head}>
        <Text style={styles.title}>{goal.emoji} {goal.title}</Text>
        <Text style={styles.pct}>{goal.progressPercent}%</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(goal.progressPercent, 100)}%` }]} />
      </View>

      <View style={styles.foot}>
        <Text style={styles.footText}>
          KES {Math.round(goal.currentAmount).toLocaleString()} saved
        </Text>
        <Text style={styles.footText}>
          Goal: {Math.round(goal.targetAmount).toLocaleString()}
          {goal.deadline ? ` · ${format(new Date(goal.deadline), 'MMM d')}` : ''}
        </Text>
      </View>

      {goal.status === 'COMPLETED' && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>✓ Goal reached!</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgRaised,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  pct: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.sm,
    color: Colors.green,
  },
  track: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.green,
    borderRadius: 10,
  },
  foot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footText: {
    fontFamily: Typography.monoRegular,
    fontSize: 10,
    color: Colors.text3,
  },
  completedBadge: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.greenDim,
    borderRadius: 6,
    paddingVertical: 4,
    alignItems: 'center',
  },
  completedText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.xs,
    color: Colors.green,
  },
});
