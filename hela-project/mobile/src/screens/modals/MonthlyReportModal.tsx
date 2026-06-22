import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { insightsApi, paymentsApi } from '../../services/api';
import InsightFlagCard from '../../components/cards/InsightFlagCard';
import { Colors, Typography, FontSize, Spacing, Radius, CategoryMeta } from '../../constants/theme';
import type { SpendingCategory } from '../../types';

export default function MonthlyReportModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const month = route.params?.month;

  const { data: subscription } = useQuery({
    queryKey: ['subscription'],
    queryFn: async () => (await paymentsApi.getStatus()).data,
  });

  const { data: insights, isLoading } = useQuery({
    queryKey: ['insights', month],
    queryFn: async () => (await insightsApi.get(month)).data,
    enabled: !!subscription?.isActive,
  });

  const { data: recurring } = useQuery({
    queryKey: ['recurring-flagged'],
    queryFn: async () => (await insightsApi.getFlagged()).data,
    enabled: !!subscription?.isActive,
  });

  // Paywall — not premium
  if (subscription && !subscription.isActive) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.paywall}>
          <Text style={styles.paywallEmoji}>📊</Text>
          <Text style={styles.paywallTitle}>Monthly reports are a Premium feature</Text>
          <Text style={styles.paywallSub}>
            See spending trends, forgotten subscriptions, and detailed insights every month.
          </Text>
          <TouchableOpacity
            style={styles.paywallBtn}
            onPress={() => navigation.replace('Premium')}
            activeOpacity={0.85}
          >
            <Text style={styles.paywallBtnText}>Upgrade — KES 299/mo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading || !insights) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.green} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  const sortedCategories = Object.entries(insights.categoryBreakdown)
    .sort(([, a], [, b]) => (b as number) - (a as number)) as [SpendingCategory, number][];

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          `My Hela spending report for ${insights.month}:\n\n` +
          `Income: KES ${insights.totalIncome.toLocaleString()}\n` +
          `Spending: KES ${insights.totalSpending.toLocaleString()}\n` +
          `Net: KES ${insights.netBalance.toLocaleString()}\n\n` +
          `Tracked with Hela 📊`,
      });
    } catch {}
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Monthly Report</Text>
        <View style={styles.premiumTag}>
          <Text style={styles.premiumTagText}>PREMIUM</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.monthLabel}>{formatMonth(insights.month)}</Text>

        {/* Stats grid */}
        <View style={styles.statGrid}>
          <StatBox label="Total spent" value={insights.totalSpending} color={Colors.red} />
          <StatBox label="Total received" value={insights.totalIncome} color={Colors.green} />
          <StatBox label="Net" value={insights.netBalance} color={Colors.blue} />
          <StatBox label="Transactions" value={insights.transactionCount} isCount />
        </View>

        {/* Insights */}
        {insights.insightFlags.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Insights</Text>
            {insights.insightFlags.map((flag, i) => (
              <InsightFlagCard key={i} text={flag} />
            ))}
          </>
        )}

        {/* Category breakdown */}
        <Text style={styles.sectionTitle}>By category</Text>
        <View style={styles.categoryList}>
          {sortedCategories.map(([cat, amount]) => {
            const meta = CategoryMeta[cat];
            const pct = Math.round((amount / insights.totalSpending) * 100);
            return (
              <View key={cat} style={styles.catRow}>
                <Text style={styles.catEmoji}>{meta?.emoji}</Text>
                <View style={styles.catInfo}>
                  <Text style={styles.catName}>{meta?.label}</Text>
                  <View style={styles.catTrack}>
                    <View style={[styles.catFill, { width: `${pct}%`, backgroundColor: meta?.color }]} />
                  </View>
                </View>
                <Text style={styles.catAmount}>{Math.round(amount).toLocaleString()}</Text>
              </View>
            );
          })}
        </View>

        {/* Forgotten subscriptions */}
        {recurring && recurring.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Forgotten subscriptions</Text>
            {recurring.map(rc => (
              <View key={rc.id} style={styles.subRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.subName}>{rc.counterparty}</Text>
                  <Text style={styles.subFreq}>Every ~{rc.frequencyDays} days</Text>
                </View>
                <Text style={styles.subAmount}>
                  KES {rc.averageAmount.toLocaleString()}
                </Text>
              </View>
            ))}
          </>
        )}

        <TouchableOpacity style={styles.exportBtn} onPress={handleShare} activeOpacity={0.8}>
          <Text style={styles.exportBtnText}>Share Report</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ label, value, color, isCount }: {
  label: string; value: number; color?: string; isCount?: boolean;
}) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, color ? { color } : null]}>
        {isCount ? value : Math.round(value).toLocaleString()}
      </Text>
    </View>
  );
}

function formatMonth(ym: string): string {
  const [year, month] = ym.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  close: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.lg,
    color: Colors.text3,
  },
  headerTitle: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: Colors.text1,
  },
  premiumTag: {
    backgroundColor: '#2D2200',
    borderWidth: 1,
    borderColor: '#5A4400',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  premiumTagText: {
    fontFamily: Typography.monoBold,
    fontSize: 9,
    color: Colors.amber,
    letterSpacing: 1,
  },
  content: { padding: Spacing.base },
  monthLabel: {
    fontFamily: Typography.monoRegular,
    fontSize: 11,
    color: Colors.text3,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: Spacing.md,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  statBox: {
    width: '47.5%',
    backgroundColor: Colors.bgRaised,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  statLabel: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
    marginBottom: 4,
  },
  statValue: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.lg,
    color: Colors.text1,
  },
  sectionTitle: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  categoryList: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  catEmoji: { fontSize: 16, width: 20 },
  catInfo: { flex: 1 },
  catName: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text2,
    marginBottom: 3,
  },
  catTrack: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  catFill: {
    height: '100%',
    borderRadius: 4,
  },
  catAmount: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.xs,
    color: Colors.text1,
    width: 60,
    textAlign: 'right',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  subName: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  subFreq: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.xs,
    color: Colors.text3,
  },
  subAmount: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize.sm,
    color: Colors.amber,
  },
  exportBtn: {
    backgroundColor: Colors.greenDim,
    borderWidth: 1,
    borderColor: Colors.greenMid,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.base,
  },
  exportBtnText: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.green,
  },
  paywall: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  paywallEmoji: { fontSize: 48, marginBottom: Spacing.base },
  paywallTitle: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.lg,
    color: Colors.text1,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  paywallSub: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text2,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  paywallBtn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  paywallBtnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
});
