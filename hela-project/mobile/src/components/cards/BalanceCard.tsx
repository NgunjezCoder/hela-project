import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, FontSize, Spacing, Radius } from '../../constants/theme';

interface Props {
  balance: number;
  income: number;
  spending: number;
  weeklyTrend?: number[]; // 0-100 normalized bar heights
}

export default function BalanceCard({ balance, income, spending, weeklyTrend }: Props) {
  const bars = weeklyTrend ?? [40, 60, 45, 80, 55, 70, 90];

  return (
    <View style={styles.card}>
      <Text style={styles.label}>M-Pesa Balance</Text>
      <View style={styles.balanceRow}>
        <Text style={styles.currency}>KES </Text>
        <Text style={styles.amount}>{formatNumber(balance)}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>In this month</Text>
          <Text style={[styles.statValue, styles.in]}>+{formatNumber(income)}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Out this month</Text>
          <Text style={[styles.statValue, styles.out]}>−{formatNumber(spending)}</Text>
        </View>
      </View>

      <View style={styles.chart}>
        {bars.map((h, i) => (
          <View key={i} style={styles.barTrack}>
            <View style={[styles.barFill, { height: `${h}%` }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0D2918',
    borderWidth: 1,
    borderColor: Colors.greenMid,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  label: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.xs,
    color: Colors.green,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: Spacing.xs,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  currency: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.md,
    color: Colors.text2,
  },
  amount: {
    fontFamily: Typography.monoBold,
    fontSize: 28,
    color: Colors.text1,
    letterSpacing: -1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  stat: { flex: 1 },
  statLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: 9,
    color: Colors.text3,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.base,
  },
  in: { color: Colors.green },
  out: { color: Colors.red },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 36,
    gap: 3,
  },
  barTrack: {
    flex: 1,
    height: '100%',
    backgroundColor: Colors.greenDim,
    borderRadius: 2,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    backgroundColor: Colors.green,
    borderRadius: 2,
    opacity: 0.8,
  },
});
