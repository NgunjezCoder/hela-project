import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { transactionsApi, savingsApi } from '../../services/api';
import { Colors, Typography, FontSize, Spacing, Radius, CategoryMeta } from '../../constants/theme';

export default function TransactionDetailModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { transactionId } = route.params;
  const queryClient = useQueryClient();

  // Pull from cached transactions list rather than a dedicated endpoint
  const { data: tx, isLoading } = useQuery({
    queryKey: ['transaction', transactionId],
    queryFn: async () => {
      const cached = queryClient
        .getQueriesData<{ pages: { content: any[] }[] }>({ queryKey: ['transactions'] })
        .flatMap(([, data]) => data?.pages.flatMap(p => p.content) ?? [])
        .find(t => t.id === transactionId);
      return cached ?? null;
    },
  });

  if (isLoading || !tx) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator color={Colors.green} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  const isIncome = tx.topCategory === 'INCOME';
  const isCharge = tx.topCategory === 'CHARGES';
  const meta = tx.spendingCategory
    ? CategoryMeta[tx.spendingCategory]
    : isIncome ? CategoryMeta.INCOME : CategoryMeta.CHARGES;

  const sign = isIncome ? '+' : '−';
  const amountColor = isIncome ? Colors.green : Colors.red;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>

        {/* Hero amount */}
        <View style={styles.hero}>
          <View style={[styles.heroIcon, { backgroundColor: `${meta?.color}18` }]}>
            <Text style={styles.heroEmoji}>{meta?.emoji}</Text>
          </View>
          <Text style={[styles.heroAmount, { color: amountColor }]}>
            {sign}KES {tx.amount.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
          </Text>
          <Text style={styles.heroMerchant}>{tx.counterparty}</Text>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{meta?.label}</Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.detailsCard}>
          <DetailRow label="Date" value={format(new Date(tx.transactedAt), 'MMM d, yyyy · h:mm a')} />
          <DetailRow label="Type" value={tx.type.replace(/_/g, ' ')} />
          {tx.mpesaTxnId && <DetailRow label="M-Pesa code" value={tx.mpesaTxnId} mono />}
          {tx.accountNumber && <DetailRow label="Account" value={tx.accountNumber} mono />}
          {tx.counterpartyPhone && <DetailRow label="Phone" value={tx.counterpartyPhone} mono />}
          {tx.transactionCost > 0 && (
            <DetailRow
              label="Transaction fee"
              value={`KES ${tx.transactionCost.toFixed(2)}`}
              valueColor={Colors.red}
            />
          )}
          {tx.balanceAfter != null && (
            <DetailRow
              label="Balance after"
              value={`KES ${tx.balanceAfter.toLocaleString('en-KE', { minimumFractionDigits: 2 })}`}
            />
          )}
        </View>

        {/* Actions */}
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('Recategorize', {
            transactionId: tx.id,
            counterparty: tx.counterparty,
          })}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBtnText}>Change category</Text>
        </TouchableOpacity>

        {!isIncome && !isCharge && (
          <TouchableOpacity
            style={styles.actionBtnGhost}
            onPress={() => navigation.navigate('CreateSavingsGoal', { linkTransactionId: tx.id })}
            activeOpacity={0.8}
          >
            <Text style={styles.actionBtnGhostText}>Link to savings goal</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value, mono, valueColor }: {
  label: string; value: string; mono?: boolean; valueColor?: string;
}) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[
        mono ? rowStyles.valueMono : rowStyles.value,
        valueColor ? { color: valueColor } : null,
      ]}>
        {value}
      </Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  label: {
    fontFamily: Typography.sansRegular,
    fontSize: FontSize.sm,
    color: Colors.text3,
  },
  value: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
  valueMono: {
    fontFamily: Typography.monoRegular,
    fontSize: FontSize.sm,
    color: Colors.text1,
  },
});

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
  content: { padding: Spacing.base },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroEmoji: { fontSize: 26 },
  heroAmount: {
    fontFamily: Typography.monoBold,
    fontSize: FontSize['2xl'],
    letterSpacing: -1,
    marginBottom: Spacing.xs,
  },
  heroMerchant: {
    fontFamily: Typography.sansSemiBold,
    fontSize: FontSize.base,
    color: Colors.text1,
    marginBottom: Spacing.sm,
  },
  heroBadge: {
    backgroundColor: Colors.bgRaised,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  heroBadgeText: {
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.xs,
    color: Colors.text2,
  },
  detailsCard: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  actionBtn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  actionBtnText: {
    fontFamily: Typography.sansBold,
    fontSize: FontSize.base,
    color: '#000',
  },
  actionBtnGhost: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  actionBtnGhostText: {
    fontFamily: Typography.sansMedium,
    fontSize: FontSize.base,
    color: Colors.text2,
  },
});
