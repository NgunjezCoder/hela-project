import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { VictoryPie } from 'victory-native';
import { Colors, Typography, FontSize, Spacing, CategoryMeta } from '../../constants/theme';
import type { SpendingCategory } from '../../types';

interface Props {
  breakdown: Partial<Record<SpendingCategory, number>>;
}

export default function CategoryDonut({ breakdown }: Props) {
  const entries = Object.entries(breakdown) as [SpendingCategory, number][];
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  if (entries.length === 0 || total === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>No spending data yet</Text>
      </View>
    );
  }

  // Sort descending, take top 5, group rest as "Other"
  const sorted = entries.sort((a, b) => b[1] - a[1]);
  const top5 = sorted.slice(0, 5);
  const rest = sorted.slice(5);
  const restSum = rest.reduce((sum, [, v]) => sum + v, 0);

  const chartData = top5.map(([cat, val]) => ({
    x: cat,
    y: val,
    color: CategoryMeta[cat]?.color ?? Colors.text3,
  }));

  if (restSum > 0) {
    chartData.push({ x: 'OTHERS', y: restSum, color: Colors.text3 });
  }

  return (
    <View style={styles.container}>
      <View style={styles.chartWrap}>
        <VictoryPie
          data={chartData}
          width={90}
          height={90}
          innerRadius={28}
          padAngle={1.5}
          colorScale={chartData.map(d => d.color)}
          labels={() => ''}
          style={{ data: { stroke: Colors.bgCard, strokeWidth: 1 } }}
        />
      </View>

      <View style={styles.legend}>
        {chartData.map((item, i) => {
          const pct = Math.round((item.y / total) * 100);
          const meta = CategoryMeta[item.x as SpendingCategory];
          return (
            <View key={i} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: item.color }]} />
              <Text style={styles.legendName} numberOfLines={1}>
                {meta?.label ?? 'Others'}
              </Text>
              <Text style={styles.legendPct}>{pct}%</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
  },
  chartWrap: {
    width: 90,
    height: 90,
  },
  legend: { flex: 1, gap: 4 },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendName: {
    flex: 1,
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
  },
  legendPct: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  emptyState: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
  },
});
